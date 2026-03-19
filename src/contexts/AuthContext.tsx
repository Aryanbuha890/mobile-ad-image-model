import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} timed out. Please refresh and try again.`));
    }, ms);

    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

function isRlsInsertError(err: any): boolean {
  const msg = String(err?.message ?? '').toLowerCase();
  return err?.code === '42501' || msg.includes('row-level security') || msg.includes('permission denied');
}

export interface Profile {
  id: string;
  email: string;
  shopName: string;
  phone: string;
  instagram: string;
  address: string;
  creditsUsed: number;
  creditLimit: number;
  isAdmin: boolean;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
}

interface DbProfile {
  id: string;
  email: string;
  shopName: string;
  phone: string;
  instagram: string;
  address: string;
  creditsUsed: number;
  creditLimit: number;
  isAdmin: boolean;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
  sessionToken?: string | null;
}

function mapDbProfile(row: DbProfile): Profile {
  return {
    id: row.id,
    email: row.email,
    shopName: row.shopName ?? '',
    phone: row.phone ?? '',
    instagram: row.instagram ?? '',
    address: row.address ?? '',
    creditsUsed: row.creditsUsed ?? 0,
    creditLimit: row.creditLimit ?? 30,
    isAdmin: row.isAdmin ?? false,
    isActive: row.isActive ?? true,
    lastLogin: row.lastLogin,
    createdAt: row.createdAt,
  };
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, shopName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  creditsRemaining: number;
  canGenerateMore: boolean;
  useCredit: () => Promise<boolean>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    const mapped = mapDbProfile(data as DbProfile);
    setProfile(mapped);
    return mapped;
  }, []);

  const ensureProfile = useCallback(async (authUser: User) => {
    try {
      return await fetchProfile(authUser.id);
    } catch (error: any) {
      // If profile does not exist, create one and continue.
      if (error?.code === 'PGRST116') {
        const fallbackShopName = authUser.email?.split('@')[0] ?? 'New Shop';
        const { error: insertError } = await supabase.from('profiles').insert({
          id: authUser.id,
          email: authUser.email,
          shopName: fallbackShopName,
          creditsUsed: 0,
          creditLimit: 30,
          isAdmin: false,
          isActive: true,
          phone: '',
          instagram: '',
          address: '',
        });

        if (insertError) {
          if (isRlsInsertError(insertError)) {
            throw new Error(
              'Database setup incomplete: profiles INSERT policy is missing. Run the SQL fix for profiles insert policy and try again.'
            );
          }
          throw insertError;
        }
        return await fetchProfile(authUser.id);
      }
      throw error;
    }
  }, [fetchProfile]);

  // Check session on mount and listen to auth changes
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const { data, error } = await withTimeout(supabase.auth.getSession(), 12000, 'Auth session check');
        if (error) throw error;

        if (!mounted) return;

        if (data.session?.user) {
          setUser(data.session.user);
          try {
            await withTimeout(ensureProfile(data.session.user), 12000, 'Profile load');
          } catch (profileErr) {
            console.error('Profile load failed during init:', profileErr);
            // Don't nuke the session if just the profile is slow.
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;

      try {
        if (session?.user) {
          setUser(session.user);
          await withTimeout(ensureProfile(session.user), 12000, 'Profile refresh');
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (listenerErr) {
        console.error('Auth state change error in listener:', listenerErr);
      } finally {
        if (mounted) setLoading(false);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [ensureProfile]);

  const signUp = async (email: string, password: string, shopName: string) => {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      // Create profile for new user
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        email,
        shopName: shopName,
        creditsUsed: 0,
        creditLimit: 30,
        isAdmin: false,
        isActive: true,
        phone: '',
        instagram: '',
        address: '',
      });

      // Ignore duplicate-row style conflicts and recover through ensureProfile.
      if (profileError && profileError.code !== '23505') {
        if (isRlsInsertError(profileError)) {
          throw new Error(
            'Signup email sent, but profile creation was blocked by database policy. Add profiles INSERT policy in Supabase SQL, then sign in.'
          );
        }
        throw profileError;
      }

      setUser(authData.user);
      await ensureProfile(authData.user);
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Perform login
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;
      if (!data.user) throw new Error('Failed to sign in');

      const ensuredProfile = await ensureProfile(data.user);

      if (ensuredProfile?.sessionToken && ensuredProfile?.lastLogin) {
        const lastLogin = new Date(ensuredProfile.lastLogin);
        const now = new Date();
        const hoursDiff = (now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60);

        if (!Number.isNaN(hoursDiff) && hoursDiff < 24) {
          await supabase.auth.signOut();
          throw new Error(
            'This account is already logged in. For security, only one login per 24 hours is allowed. Please contact admin to reset session.'
          );
        }
      }

      // Generate unique session token and update last login
      const sessionToken = `${data.user.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          sessionToken: sessionToken,
          lastLogin: new Date().toISOString(),
        })
        .eq('id', data.user.id);

      if (updateError) throw updateError;

      setUser(data.user);
      await fetchProfile(data.user.id);
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      if (user) {
        await supabase
          .from('profiles')
          .update({ sessionToken: null })
          .eq('id', user.id);
      }

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) throw new Error('No user logged in');

    try {
      const dbUpdates: Record<string, any> = {};
      if (updates.shopName !== undefined) dbUpdates.shopName = updates.shopName;
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
      if (updates.instagram !== undefined) dbUpdates.instagram = updates.instagram;
      if (updates.address !== undefined) dbUpdates.address = updates.address;
      if (updates.creditsUsed !== undefined) dbUpdates.creditsUsed = updates.creditsUsed;
      if (updates.creditLimit !== undefined) dbUpdates.creditLimit = updates.creditLimit;
      if (updates.isActive !== undefined) dbUpdates.isActive = updates.isActive;
      if (updates.isAdmin !== undefined) dbUpdates.isAdmin = updates.isAdmin;

      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.id);

      if (error) throw error;
      await fetchProfile(user.id);
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  };

  const useCredit = async (): Promise<boolean> => {
    if (!user || !profile) return false;
    if (!canGenerateMore) {
      return false;
    }

    try {
      const newCreditsUsed = profile.creditsUsed + 1;

      // Update profile
      const { error } = await supabase
        .from('profiles')
        .update({ creditsUsed: newCreditsUsed })
        .eq('id', user.id);

      if (error) throw error;

      // Log to credit history
      await supabase.from('creditHistory').insert({
        userId: user.id,
        changeAmount: -1,
        reason: 'Photo generation',
      });

      // If approaching limit, send notification
      if (newCreditsUsed >= profile.creditLimit - 5) {
        await supabase.from('notifications').insert({
          userId: user.id,
          title: 'Credit Warning',
          message: `You have used ${newCreditsUsed} of ${profile.creditLimit} photos. Only ${profile.creditLimit - newCreditsUsed} remaining.`,
          type: 'warning',
        });
      }

      await fetchProfile(user.id);
      return true;
    } catch (error) {
      console.error('Credit usage error:', error);
      return false;
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  const creditsRemaining = profile
    ? Math.max(0, profile.creditLimit - profile.creditsUsed)
    : 0;

  const canGenerateMore = profile
    ? profile.creditsUsed < profile.creditLimit && profile.isActive
    : false;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signUp,
        signIn,
        signOut,
        updateProfile,
        creditsRemaining,
        canGenerateMore,
        useCredit,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
