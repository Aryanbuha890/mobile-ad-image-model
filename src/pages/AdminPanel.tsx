import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Send, Loader2, LogOut, UserCheck, CreditCard, Bell, ChevronDown, ChevronUp, CheckCircle, XCircle, Search } from 'lucide-react';

interface Profile {
  id: string; email: string; shopName: string; phone: string; instagram: string; address: string; creditsUsed: number; creditLimit: number; isActive: boolean; createdAt: string;
}

interface DbProfile {
  id: string; email: string; shopName: string; phone: string; instagram: string; address: string; creditsUsed: number; creditLimit: number; isActive: boolean; createdAt: string;
}

function mapDbProfile(row: DbProfile): Profile {
  return {
    id: row.id, email: row.email, shopName: row.shopName ?? '', phone: row.phone ?? '', instagram: row.instagram ?? '', address: row.address ?? '', creditsUsed: row.creditsUsed ?? 0, creditLimit: row.creditLimit ?? 30, isActive: row.isActive ?? true, createdAt: row.createdAt
  };
}

interface CreditChange { userId: string; changeAmount: number; reason: string; }

export default function AdminPanel() {
  const { profile, signOut } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'credits' | 'notifications'>('users');
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [creditForm, setCreditForm] = useState<CreditChange>({ userId: '', changeAmount: 0, reason: '' });
  const [notificationForm, setNotificationForm] = useState({ userId: '', title: '', message: '' });
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => { if (profile?.isAdmin) fetchUsers(); }, [profile]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('profiles').select('*').order('createdAt', { ascending: false });
      if (error) throw error;
      setUsers(((data as DbProfile[]) || []).map(mapDbProfile));
    } catch (error) { console.error('Failed to fetch users:', error); } finally { setLoading(false); }
  };

  const handleUpdateUser = async (userId: string, updates: any) => {
    try {
      const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
      if (error) throw error;
      setUsers(users.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
      showSuccess('User status updated successfully');
    } catch (error) { console.error('Failed to update user:', error); }
  };

  const handleChangeCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditForm.userId || creditForm.changeAmount === 0) return;
    try {
      const user = users.find((u) => u.id === creditForm.userId);
      if (!user) return;
      const newCreditLimit = Math.max(0, user.creditLimit + creditForm.changeAmount);
      await handleUpdateUser(creditForm.userId, { creditLimit: newCreditLimit });
      await supabase.from('creditHistory').insert({ userId: creditForm.userId, changeAmount: creditForm.changeAmount, reason: creditForm.reason, adminId: profile?.id });
      setCreditForm({ userId: '', changeAmount: 0, reason: '' });
      showSuccess(`Credits successfully ${creditForm.changeAmount > 0 ? 'added to' : 'removed from'} user account`);
    } catch (error) { console.error('Failed to change credits:', error); }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationForm.userId) return;
    try {
      await supabase.from('notifications').insert({ userId: notificationForm.userId, title: notificationForm.title, message: notificationForm.message, type: 'info' });
      setNotificationForm({ userId: '', title: '', message: '' });
      showSuccess('System notification broadcasted successfully');
    } catch (error) { console.error('Failed to send notification:', error); }
  };

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  if (!profile?.isAdmin) {
    return (
      <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B0D14', color: '#E8EEFF', padding: '40px 24px', fontFamily: "'Inter', system-ui, sans-serif" }}>
        <div style={{ textAlign: 'center', padding: '32px', borderRadius: '20px', maxWidth: '400px', width: '100%', backgroundColor: '#12151E', border: '1px solid #252A3A', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <XCircle size={48} style={{ margin: '0 auto 16px auto', color: '#EF4444' }} />
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Access Denied</h1>
          <p style={{ fontSize: '14px', color: '#8090B8' }}>You don't have administrative privileges to view this workspace.</p>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (u.shopName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100%', backgroundColor: '#0B0D14', color: '#E8EEFF', padding: '40px 24px', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>

        {/* Header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #252A3A', paddingBottom: '24px', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>Admin Dashboard</h1>
            <p style={{ fontSize: '14px', color: '#8090B8', margin: '0' }}>Manage user accounts, limits, and system notifications.</p>
          </div>
          <button
            onClick={() => { if (window.confirm('Logout?')) signOut(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '16px', fontSize: '14px', fontWeight: '600', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Global Success Indicator */}
        {successMessage && (
          <div style={{ padding: '16px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', color: '#22C55E' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <p style={{ fontSize: '14px', fontWeight: 'bold', margin: '0' }}>{successMessage}</p>
          </div>
        )}

        {/* Tabs Navigation */}
        <div style={{ borderBottom: '1px solid #252A3A', display: 'flex', overflowX: 'auto' }}>
          {[
            { id: 'users', name: 'User Management', icon: UserCheck },
            { id: 'credits', name: 'Credit Settings', icon: CreditCard },
            { id: 'notifications', name: 'System Notifications', icon: Bell },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '16px 20px', fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap', cursor: 'pointer', background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid #4F7FFF' : '2px solid transparent',
                color: activeTab === tab.id ? '#4F7FFF' : '#8090B8',
                transition: 'all 0.2s',
              }}
            >
              <tab.icon size={16} />
              {tab.name}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div style={{ backgroundColor: '#12151E', borderRadius: '20px', border: '1px solid #252A3A', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', minHeight: '500px' }}>
          
          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ padding: '24px', borderBottom: '1px solid #252A3A', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Network Entities</h2>
                <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#8090B8' }} />
                  <input 
                    type="text" 
                    placeholder="Search by email or shop... " 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%', padding: '10px 16px 10px 40px', borderRadius: '12px', fontSize: '14px', outline: 'none', backgroundColor: '#0B0D14', border: '1px solid #252A3A', color: '#E8EEFF' }}
                  />
                </div>
              </div>

              <div style={{ padding: '24px' }}>
                {loading ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}><Loader2 className="animate-spin" size={32} style={{ color: '#4F7FFF' }} /></div>
                ) : filteredUsers.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '80px 0', color: '#8090B8' }}>
                    <UserCheck style={{ margin: '0 auto 16px auto', opacity: '0.2' }} size={48} />
                    <p style={{ margin: '0' }}>No matching users found in the system.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {filteredUsers.map((user) => (
                      <div key={user.id} style={{ borderRadius: '16px', overflow: 'hidden', backgroundColor: '#0B0D14', border: '1px solid #252A3A' }}>
                        <button
                          onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                          style={{ width: '100%', padding: '16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', outline: 'none' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF' }}>
                              {user.shopName ? user.shopName[0].toUpperCase() : <UserCheck size={16} />}
                            </div>
                            <div>
                              <h3 style={{ fontSize: '15px', fontWeight: 'bold', color: '#E8EEFF', margin: '0 0 4px 0' }}>{user.shopName || 'Unnamed Business'}</h3>
                              <p style={{ fontSize: '12px', color: '#8090B8', margin: '0' }}>{user.email}</p>
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#4F7FFF', margin: '0 0 2px 0' }}>
                                {user.creditsUsed} <span style={{ color: '#8090B8' }}>/ {user.creditLimit}</span>
                              </p>
                              <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'bold', color: '#8090B8', margin: '0' }}>Credits</p>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <div
                                style={{
                                  padding: '4px 12px', borderRadius: '999px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em',
                                  backgroundColor: user.isActive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                  color: user.isActive ? '#22C55E' : '#EF4444'
                                }}
                              >
                                {user.isActive ? 'Active' : 'Suspended'}
                              </div>
                              <div style={{ color: '#8090B8', transition: 'transform 0.2s', transform: expandedUser === user.id ? 'rotate(180deg)' : 'rotate(0)' }}>
                                <ChevronDown size={20} />
                              </div>
                            </div>
                          </div>
                        </button>

                        {expandedUser === user.id && (
                          <div style={{ padding: '20px', borderTop: '1px solid #252A3A', backgroundColor: '#12151E' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                              <div style={{ flex: '1 1 200px' }}>
                                <span style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Phone Number</span> 
                                <span style={{ fontSize: '14px', fontWeight: '500', color: '#E8EEFF' }}>{user.phone || '--'}</span>
                              </div>
                              <div style={{ flex: '1 1 200px' }}>
                                <span style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Instagram</span> 
                                <span style={{ fontSize: '14px', fontWeight: '500', color: '#E8EEFF' }}>{user.instagram || '--'}</span>
                              </div>
                              <div style={{ flex: '1 1 200px' }}>
                                <span style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Joined Date</span> 
                                <span style={{ fontSize: '14px', fontWeight: '500', color: '#E8EEFF' }}>{new Date(user.createdAt).toLocaleDateString()}</span>
                              </div>
                              <div style={{ flex: '1 1 100%' }}>
                                <span style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Business Address</span> 
                                <span style={{ fontSize: '14px', fontWeight: '500', lineHeight: '1.5', color: '#E8EEFF' }}>{user.address || '--'}</span>
                              </div>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '16px', borderTop: '1px solid #252A3A', marginTop: '24px' }}>
                              <button
                                onClick={() => handleUpdateUser(user.id, { isActive: !user.isActive })}
                                style={{
                                  padding: '10px 20px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', borderRadius: '12px', border: 'none', cursor: 'pointer',
                                  backgroundColor: user.isActive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                                  color: user.isActive ? '#EF4444' : '#22C55E'
                                }}
                              >
                                {user.isActive ? 'Suspend Account' : 'Reactivate Account'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CREDITS TAB */}
          {activeTab === 'credits' && (
            <div style={{ padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '100%', maxWidth: '500px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div style={{ width: '48px', height: '48px', margin: '0 auto 16px auto', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF' }}>
                    <CreditCard size={24} />
                  </div>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 8px 0' }}>Allocate Resources</h2>
                  <p style={{ fontSize: '14px', color: '#8090B8', margin: '0' }}>Adjust credit limits for registered users.</p>
                </div>

                <form onSubmit={handleChangeCredits} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Select Target User</label>
                    <select
                      required
                      value={creditForm.userId}
                      onChange={(e) => setCreditForm({ ...creditForm, userId: e.target.value })}
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px' }}
                    >
                      <option value="">Choose a user account...</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.shopName || u.email}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Credit Adjustment (+/-)</label>
                    <input
                      type="number"
                      required
                      value={creditForm.changeAmount || ''}
                      onChange={(e) => setCreditForm({ ...creditForm, changeAmount: parseInt(e.target.value) || 0 })}
                      placeholder="e.g. 50 or -10"
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px' }}
                    />
                    <p style={{ marginTop: '8px', fontSize: '12px', fontWeight: '500', color: '#8090B8', margin: '8px 0 0 0' }}>Use negative numbers to deduct credits.</p>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Audit Log Reason</label>
                    <input
                      type="text"
                      required
                      value={creditForm.reason}
                      onChange={(e) => setCreditForm({ ...creditForm, reason: e.target.value })}
                      placeholder="e.g. Promotional Bonus, Correction"
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px' }}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', backgroundColor: '#4F7FFF', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}
                  >
                    Apply Credit Adjustment
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div style={{ padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '100%', maxWidth: '500px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <div style={{ width: '48px', height: '48px', margin: '0 auto 16px auto', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF' }}>
                    <Bell size={24} />
                  </div>
                  <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 8px 0' }}>Broadcast Message</h2>
                  <p style={{ fontSize: '14px', color: '#8090B8', margin: '0' }}>Send a direct system notification to a specific user.</p>
                </div>

                <form onSubmit={handleSendNotification} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Select Recipient</label>
                    <select
                      required
                      value={notificationForm.userId}
                      onChange={(e) => setNotificationForm({ ...notificationForm, userId: e.target.value })}
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px' }}
                    >
                      <option value="">Choose a user account...</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.shopName || u.email}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Payload Title</label>
                    <input
                      type="text"
                      required
                      value={notificationForm.title}
                      onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
                      placeholder="e.g. Account Update"
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#8090B8', marginBottom: '8px' }}>Payload Content</label>
                    <textarea
                      rows={5}
                      required
                      value={notificationForm.message}
                      onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
                      placeholder="Write your message here..."
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', outline: 'none', border: '1px solid #252A3A', backgroundColor: '#0B0D14', color: '#E8EEFF', fontSize: '14px', resize: 'none' }}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', backgroundColor: '#4F7FFF', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}
                  >
                    <Send size={18} /> Transmit Message
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
