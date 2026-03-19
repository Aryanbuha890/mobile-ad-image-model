import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { LogOut, Loader2, Edit2, ShieldCheck, Mail, Store, MapPin, Phone, Instagram, Save, X, AlertCircle, Bell } from 'lucide-react';

interface Notification {
  id: string; title: string; message: string; type: 'info' | 'warning' | 'success'; read: boolean; createdAt: string;
}
interface DbNotification {
  id: string; title: string; message: string; type: 'info' | 'warning' | 'success'; read: boolean; createdAt: string;
}

export default function UserProfile() {
  const { user, profile, signOut, updateProfile, creditsRemaining } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(profile);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      const { data } = await supabase.from('notifications').select('*').eq('userId', user.id).order('createdAt', { ascending: false }).limit(20);
      if (data) setNotifications((data as DbNotification[]).map(n => ({ ...n })));
    };
    fetchNotifications();
    const subscription = supabase.channel(`notifications:${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `userId=eq.${user.id}` },
        payload => setNotifications(p => [{ ...(payload.new as DbNotification) }, ...p])
      ).subscribe();
    return () => { subscription.unsubscribe(); };
  }, [user]);

  const handleSaveProfile = async () => {
    if (!editData) return;
    setLoading(true);
    try {
      await updateProfile({ shopName: editData.shopName, phone: editData.phone, instagram: editData.instagram, address: editData.address });
      setIsEditing(false);
    } catch (error) { console.error('Failed to update profile:', error); } finally { setLoading(false); }
  };

  if (!profile) return null;

  const creditsUsagePercent = (profile.creditsUsed / profile.creditLimit) * 100;
  const isAtLimit = creditsRemaining === 0;

  return (
    <div style={{ minHeight: '100%', backgroundColor: '#0B0D14', color: '#E8EEFF', padding: '40px 24px', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>

        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #252A3A', paddingBottom: '24px', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>User Profile</h1>
            <p style={{ fontSize: '14px', color: '#8090B8', margin: '0' }}>Manage your business details and workspace credits.</p>
          </div>

          <button
            onClick={() => { if (window.confirm('Logout?')) signOut(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '16px', fontSize: '14px', fontWeight: '600', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Desktop Grid Layout using Flex */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>

          {/* LEFT CONTENT (2/3 width) */}
          <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Credits Card */}
            <div style={{ padding: '24px', borderRadius: '20px', backgroundColor: '#12151E', border: '1px solid #252A3A', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Credit Usage</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#22C55E' }}>
                  <ShieldCheck size={14} /> Active Plan
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '12px' }}>
                <span style={{ color: '#8090B8' }}>Total Credits Used</span>
                <span style={{ fontWeight: 'bold' }}>{profile.creditsUsed} <span style={{ color: '#8090B8' }}>/ {profile.creditLimit}</span></span>
              </div>

              <div style={{ width: '100%', height: '10px', borderRadius: '999px', overflow: 'hidden', backgroundColor: '#0B0D14', border: '1px solid #252A3A', marginBottom: '24px' }}>
                <div
                  style={{ height: '100%', borderRadius: '999px', transition: 'width 0.5s ease-out', width: `${Math.min(creditsUsagePercent, 100)}%`, backgroundColor: '#4F7FFF' }}
                />
              </div>

              <div style={{ padding: '16px', borderRadius: '16px', display: 'flex', alignItems: 'flex-start', gap: '16px', backgroundColor: '#0B0D14', border: '1px solid #252A3A' }}>
                <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: isAtLimit ? 'rgba(239, 68, 68, 0.1)' : 'rgba(79, 127, 255, 0.1)', color: isAtLimit ? '#EF4444' : '#4F7FFF' }}>
                  <AlertCircle size={20} />
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 4px 0' }}>{creditsRemaining} photos remaining in your limit.</p>
                  <p style={{ fontSize: '12px', color: '#8090B8', margin: '0', lineHeight: '1.4' }}>
                    {isAtLimit ? "You've reached your limit. Contact admin for more." : "You can generate more ad images safely."}
                  </p>
                </div>
              </div>
            </div>

            {/* Business Details Card */}
            <div style={{ padding: '24px', borderRadius: '20px', backgroundColor: '#12151E', border: '1px solid #252A3A', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #252A3A', paddingBottom: '16px', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Business Details</h2>
                {!isEditing && (
                  <button 
                    onClick={() => { setEditData(profile); setIsEditing(true); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF', border: 'none', cursor: 'pointer' }}
                  >
                    <Edit2 size={14} /> Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', margin: '0 0 8px 0' }}>Shop Name</label>
                      <input
                        type="text"
                        value={editData?.shopName || ''}
                        onChange={e => setEditData(editData ? { ...editData, shopName: e.target.value } : null)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF' }}
                      />
                    </div>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', margin: '0 0 8px 0' }}>Phone Number</label>
                      <input
                        type="tel"
                        value={editData?.phone || ''}
                        onChange={e => setEditData(editData ? { ...editData, phone: e.target.value } : null)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', margin: '0 0 8px 0' }}>Instagram Handle</label>
                    <input
                      type="text"
                      value={editData?.instagram || ''}
                      onChange={e => setEditData(editData ? { ...editData, instagram: e.target.value } : null)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', margin: '0 0 8px 0' }}>Shop Address</label>
                    <textarea
                      rows={3}
                      value={editData?.address || ''}
                      onChange={e => setEditData(editData ? { ...editData, address: e.target.value } : null)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', resize: 'none' }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '16px', borderTop: '1px solid #252A3A' }}>
                    <button 
                      onClick={handleSaveProfile} 
                      disabled={loading}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '16px', fontSize: '14px', fontWeight: 'bold', backgroundColor: '#4F7FFF', color: '#FFFFFF', border: 'none', cursor: loading ? 'not-allowed' : 'pointer' }}
                    >
                      {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                      Save Changes
                    </button>
                    <button 
                      onClick={() => setIsEditing(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '16px', fontSize: '14px', fontWeight: 'bold', backgroundColor: 'transparent', color: '#E8EEFF', border: '1px solid #252A3A', cursor: 'pointer' }}
                    >
                      <X size={16} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 24px' }}>
                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8090B8', marginBottom: '8px' }}>
                      <Store size={14} />
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', margin: '0' }}>Shop Name</p>
                    </div>
                    <p style={{ fontSize: '15px', fontWeight: '500', margin: '0' }}>{profile.shopName || '--'}</p>
                  </div>

                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8090B8', marginBottom: '8px' }}>
                      <Mail size={14} />
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', margin: '0' }}>Email Account</p>
                    </div>
                    <p style={{ fontSize: '15px', fontWeight: '500', margin: '0' }}>{profile.email}</p>
                  </div>

                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8090B8', marginBottom: '8px' }}>
                      <Phone size={14} />
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', margin: '0' }}>Phone Contact</p>
                    </div>
                    <p style={{ fontSize: '15px', fontWeight: '500', margin: '0' }}>{profile.phone || '--'}</p>
                  </div>

                  <div style={{ flex: '1 1 200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8090B8', marginBottom: '8px' }}>
                      <Instagram size={14} />
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', margin: '0' }}>Instagram Hub</p>
                    </div>
                    <p style={{ fontSize: '15px', fontWeight: '500', margin: '0' }}>{profile.instagram || '--'}</p>
                  </div>

                  <div style={{ flex: '1 1 100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8090B8', marginBottom: '8px' }}>
                      <MapPin size={14} />
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', margin: '0' }}>Registered Address</p>
                    </div>
                    <p style={{ fontSize: '15px', fontWeight: '500', margin: '0', lineHeight: '1.5' }}>{profile.address || '--'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT CONTENT (1/3 width) - Notifications */}
          <div style={{ flex: '1 1 300px', backgroundColor: '#12151E', borderRadius: '20px', border: '1px solid #252A3A', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', minHeight: '500px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid #252A3A', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: '0' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Notifications</h2>
              <div style={{ width: '32px', height: '32px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF' }}>
                {notifications.length}
              </div>
            </div>

            <div style={{ flex: '1', overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Bell style={{ margin: '0 auto 12px auto', opacity: '0.2', color: '#E8EEFF' }} size={32} />
                  <p style={{ fontSize: '14px', color: '#8090B8', margin: '0' }}>No active notifications.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} style={{ padding: '16px', borderRadius: '16px', backgroundColor: '#0B0D14', border: '1px solid #252A3A' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 'bold', color: '#E8EEFF', margin: '0 0 4px 0' }}>{n.title}</h3>
                    <p style={{ fontSize: '12px', color: '#8090B8', margin: '0', lineHeight: '1.5' }}>{n.message}</p>
                    <p style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F7FFF', margin: '12px 0 0 0' }}>
                      {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
