import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import UserProfile from './pages/UserProfile';
import AdminPanel from './pages/AdminPanel';
import CreditGuard from './components/CreditGuard';
import PosterStudio from './App';
import { Settings, Home, LayoutGrid, LogOut, Loader2 } from 'lucide-react';

function AppRouter() {
  const { user, profile, loading, signOut } = useAuth();
  const [currentPage, setCurrentPage] = useState<'studio' | 'profile' | 'admin'>('studio');

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B0D14', color: '#E8EEFF', fontFamily: "'Inter', sans-serif" }}>
        <Loader2 size={40} style={{ marginBottom: '16px', color: '#4F7FFF' }} className="animate-spin" />
        <p style={{ fontSize: '14px', fontWeight: '600', color: '#8090B8', letterSpacing: '0.05em' }}>GETTING YOUR WORKSPACE READY...</p>
      </div>
    );
  }

  if (!user || !profile) return <AuthPage />;

  return (
    <div style={{ height: '100vh', backgroundColor: '#0B0D14', color: '#E8EEFF', overflow: 'hidden', display: 'flex', flexDirection: 'column', fontFamily: "'Inter', system-ui, sans-serif" }}>
      
      {/* Premium Navbar */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, backgroundColor: 'rgba(11, 13, 20, 0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #252A3A', flexShrink: 0 }}>
        <div style={{ width: '100%', maxWidth: '1440px', margin: '0 auto', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
          
          {/* Brand Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '16px', color: '#FFFFFF', background: 'linear-gradient(135deg, #4F7FFF 0%, #3b5bdb 100%)', boxShadow: '0 2px 10px rgba(79, 127, 255, 0.4)' }}>
              PS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
              <span style={{ fontSize: '14px', fontWeight: '800', tracking: '-0.01em', color: '#E8EEFF' }}>Poster Studio</span>
              <span style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', tracking: '0.05em', color: '#4F7FFF' }}>{profile.shopName || 'Dashboard'}</span>
            </div>
          </div>

          {/* Navigation Controller (Centered Pillar) */}
          <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', padding: '4px', borderRadius: '14px', backgroundColor: '#12151E', border: '1px solid #252A3A' }}>
            {[
              { id: 'studio', label: 'Studio', icon: Home },
              { id: 'profile', label: 'Profile', icon: Settings },
              ...(profile.isAdmin ? [{ id: 'admin', label: 'Admin', icon: LayoutGrid }] : []),
            ].map((tab) => {
              const isActive = currentPage === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentPage(tab.id as any)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    backgroundColor: isActive ? '#252A3A' : 'transparent',
                    color: isActive ? '#E8EEFF' : '#8090B8',
                    fontSize: '13px', fontWeight: '600'
                  }}
                >
                  <tab.icon size={16} color={isActive ? '#4F7FFF' : '#8090B8'} />
                  <span style={{ display: typeof window !== 'undefined' && window.innerWidth < 640 ? 'none' : 'inline' }}>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Service Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
            <div id="studio-toolbar-portal" style={{ display: 'flex', alignItems: 'center' }}></div>

            <div style={{ height: '24px', width: '1px', backgroundColor: '#252A3A' }}></div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '999px', backgroundColor: 'rgba(79, 127, 255, 0.05)', border: '1px solid rgba(79, 127, 255, 0.1)' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#8090B8' }}>Credits:</span>
              <span style={{ 
                fontSize: '11px', fontWeight: '800',
                color: profile.creditsUsed >= profile.creditLimit ? '#EF4444' : profile.creditLimit - profile.creditsUsed <= 5 ? '#EAB308' : '#22C55E'
              }}>
                {Math.max(0, profile.creditLimit - profile.creditsUsed)}
              </span>
            </div>

            <button
              onClick={() => { if (window.confirm('Are you sure you want to sign out?')) signOut(); }}
              style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#12151E', border: '1px solid #252A3A', cursor: 'pointer', color: '#EF4444' }}
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>

        </div>
      </nav>

      {/* Surface Layer */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', width: '100%' }}>
        {currentPage === 'studio' && <PosterStudio embedded />}
        {currentPage === 'profile' && (
          <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
            <UserProfile />
          </div>
        )}
        {currentPage === 'admin' && (
          <div style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}>
            <AdminPanel />
          </div>
        )}
      </div>

      <CreditGuard />
    </div>
  );
}

export default function Root() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
