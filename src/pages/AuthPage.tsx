import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, Store, Eye, EyeOff, Loader2, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

function mapAuthError(err: unknown, isLogin: boolean): string {
  const raw = err instanceof Error
    ? err.message
    : typeof err === 'object' && err && 'message' in err
      ? String((err as any).message)
      : 'Something went wrong. Please try again.';
  const msg = raw.toLowerCase();

  if (msg.includes('email rate limit exceeded')) return 'Too many signup attempts. Please wait 60 seconds.';
  if (msg.includes('user already registered')) return 'Email is registered. Please sign in instead.';
  if (msg.includes('invalid login credentials')) return 'Invalid email or password.';
  if (msg.includes('email not confirmed')) return 'Your email is not confirmed yet. Check your inbox.';
  if (!isLogin && msg.includes('password')) return 'Password is too weak (min 6 chars).';
  return raw;
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);

  const { signUp, signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLogin && cooldownSec > 0) return;
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        if (!shopName.trim()) throw new Error('Shop name is required');
        await signUp(email, password, shopName);
      }
    } catch (err) {
      const msg = mapAuthError(err, isLogin);
      setError(msg);
      if (!isLogin && msg.toLowerCase().includes('too many signup attempts')) {
        setCooldownSec(60);
      }
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => setCooldownSec((s) => (s > 1 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  return (
    <div
      className="min-h-full flex items-center justify-center p-4 sm:p-8"
      style={{ backgroundColor: '#0B0D14', color: '#E8EEFF', fontFamily: "'Inter', system-ui, sans-serif", minHeight: '100vh', padding: '2rem' }}
    >
      <div
        className="w-full max-w-5xl rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl"
        style={{ backgroundColor: '#12151E', border: '1px solid #252A3A', display: 'flex', borderRadius: '16px' }}
      >

        {/* Left Side: Branding */}
        <div
          className="hidden md:flex flex-col justify-between relative md:w-1/2"
          style={{ 
            background: 'linear-gradient(135deg, #181C28 0%, #0B0D14 100%)', 
            borderRight: '1px solid #252A3A',
            padding: '3rem',
            width: '50%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div className="relative z-10">
            <div
              className="inline-flex items-center gap-2 rounded-full font-bold uppercase tracking-widest"
              style={{ backgroundColor: 'rgba(79, 127, 255, 0.1)', color: '#4F7FFF', border: '1px solid rgba(79, 127, 255, 0.2)', padding: '4px 12px', fontSize: '12px', marginBottom: '24px' }}
            >
              <Sparkles size={14} />
              Pro Poster Workflow
            </div>
            <h1 className="font-black leading-tight" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '48px', marginBottom: '16px' }}>
              Poster Studio
            </h1>
            <p className="leading-relaxed" style={{ color: '#8090B8', fontSize: '16px' }}>
              Create high-quality ad posters with secure usage controls, beautiful templates, and dynamic design elements.
            </p>
          </div>

          <div className="relative z-10" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '48px' }}>
            {[
              'One active session per account',
              'Credit limits controlled by admin',
              'Usage tracking and analytics'
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 font-medium" style={{ color: '#C8D0F0', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ShieldCheck size={18} style={{ color: '#22C55E' }} />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-1/2 flex flex-col justify-center" style={{ padding: '3rem', width: '100%', maxWidth: '500px', margin: '0 auto' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 className="font-bold" style={{ fontSize: '32px', marginBottom: '8px' }}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p style={{ color: '#8090B8', fontSize: '14px' }}>
              {isLogin ? 'Sign in to continue building posters' : 'Start with secure access and 30 credits'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label className="block font-bold uppercase tracking-wider" style={{ color: '#8090B8', fontSize: '12px', marginBottom: '8px' }}>Email address</label>
              <div className="relative flex items-center" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={18} className="absolute" style={{ color: '#8090B8', position: 'absolute', left: '16px' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full focus:outline-none transition-colors"
                  style={{ backgroundColor: '#181C28', border: '1px solid #333A50', color: '#E8EEFF', width: '100%', padding: '12px 16px 12px 48px', borderRadius: '12px' }}
                />
              </div>
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider" style={{ color: '#8090B8', fontSize: '12px', marginBottom: '8px' }}>Password</label>
              <div className="relative flex items-center" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} className="absolute" style={{ color: '#8090B8', position: 'absolute', left: '16px' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full focus:outline-none transition-colors"
                  style={{ backgroundColor: '#181C28', border: '1px solid #333A50', color: '#E8EEFF', width: '100%', padding: '12px 48px 12px 48px', borderRadius: '12px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute focus:outline-none"
                  style={{ color: '#8090B8', position: 'absolute', right: '16px', background: 'transparent', border: 'none', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block font-bold uppercase tracking-wider" style={{ color: '#8090B8', fontSize: '12px', marginBottom: '8px' }}>Shop Name</label>
                <div className="relative flex items-center" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Store size={18} className="absolute" style={{ color: '#8090B8', position: 'absolute', left: '16px' }} />
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Your Business Name"
                    required
                    className="w-full focus:outline-none transition-colors"
                    style={{ backgroundColor: '#181C28', border: '1px solid #333A50', color: '#E8EEFF', width: '100%', padding: '12px 16px 12px 48px', borderRadius: '12px' }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="flex gap-3 text-sm" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#EF4444', padding: '16px', borderRadius: '12px', display: 'flex', gap: '12px' }}>
                <AlertCircle size={18} className="flex-shrink-0" />
                <div>
                  <p>{error}</p>
                  {!isLogin && (
                    <button type="button" onClick={() => { setIsLogin(true); setError(''); }} className="font-semibold underline mt-2 text-xs hover:opacity-80" style={{ marginTop: '8px', cursor: 'pointer', background: 'transparent', border: 'none', color: 'inherit', textDecoration: 'underline' }}>
                      Use Sign In Instead
                    </button>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (!isLogin && cooldownSec > 0)}
              className="w-full font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: '#4F7FFF', color: '#FFF', width: '100%', padding: '14px', borderRadius: '12px', marginTop: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', cursor: loading ? 'not-allowed' : 'pointer', border: 'none' }}
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> {isLogin ? 'Authenticating...' : 'Preparing...'}</>
              ) : (!isLogin && cooldownSec > 0) ? (
                `Please wait ${cooldownSec}s`
              ) : (
                (isLogin ? 'Sign In' : 'Create Account')
              )}
            </button>
          </form>

          <div className="text-center text-sm" style={{ color: '#8090B8', marginTop: '32px', textAlign: 'center' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="font-bold hover:opacity-80" style={{ color: '#4F7FFF', background: 'transparent', border: 'none', cursor: 'pointer', marginLeft: '4px' }}>
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
