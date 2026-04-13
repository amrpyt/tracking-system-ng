import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lock, User } from 'lucide-react';

type AuthMode = 'login' | 'signup';

export function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: data.user.email,
            role: 'employee',
          });
        }

        setSuccessMessage('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
        setMode('login');
        setPassword('');
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        if (!data.user) throw new Error('No user returned');

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (!profile?.role) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email: data.user.email,
            role: 'employee',
          });
        }

        document.cookie = 'supabase.auth.token=; Max-Age=0; path=/; domain=localhost';
        document.cookie = 'supabase.auth.token=; Max-Age=0; path=/';
        window.location.replace('/');
        return;
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('Invalid login credentials') || message.includes('Wrong password')) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else if (message.includes('already registered') || message.includes('already exists')) {
        setError('هذا البريد الإلكتروني مسجل بالفعل. حاول تسجيل الدخول.');
      } else if (message.includes('Email not confirmed')) {
        setError('لم يتم تأكيد البريد الإلكتروني. راجع صندوق الوارد.');
      } else {
        setError(message || 'حدث خطأ أثناء تسجيل الدخول');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page" dir="rtl">
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect x="2" y="2" width="36" height="36" rx="8" stroke="#c8973e" strokeWidth="1.5"/>
              <path d="M10 30V10L30 30" stroke="#c8973e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M30 10V30" stroke="#e8c076" strokeWidth="2.5" strokeLinecap="round"/>
              <circle cx="10" cy="10" r="3" fill="#c8973e"/>
            </svg>
          </div>
          <h1 className="login-title">نظام التتبع</h1>
          <p className="login-subtitle">مكتب هندسي — إدارة تصاريح الحفر والأجهزة</p>
        </div>

        {/* Tabs */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${mode === 'login' ? 'login-tab--active' : ''}`}
            onClick={() => { setMode('login'); setError(null); setSuccessMessage(null); }}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            className={`login-tab ${mode === 'signup' ? 'login-tab--active' : ''}`}
            onClick={() => { setMode('signup'); setError(null); setSuccessMessage(null); }}
          >
            إنشاء حساب
          </button>
        </div>

        {/* Form */}
        <div className="login-body">
          <form onSubmit={handleSubmit} className="login-form">
            <h2 className="login-form-title">
              {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </h2>
            <p className="login-form-desc">
              {mode === 'login'
                ? 'أدخل بريدك الإلكتروني وكلمة المرور'
                : 'أنشئ حسابًا جديدًا للمتابعة'}
            </p>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success" role="status">
                {successMessage}
              </div>
            )}

            <div className="login-field">
              <label htmlFor="email" className="login-label">
                البريد الإلكتروني
              </label>
              <div className="login-input-wrapper">
                <User size={16} className="login-input-icon" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input"
                  style={{ paddingRight: '36px' }}
                  placeholder="example@domain.com"
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="password" className="login-label">
                كلمة المرور
              </label>
              <div className="login-input-wrapper">
                <Lock size={16} className="login-input-icon" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="input"
                  style={{ paddingRight: '36px' }}
                  placeholder={mode === 'signup' ? '6 أحرف على الأقل' : '••••••••'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={isLoading}>
              {isLoading
                ? 'جارٍ التحميل...'
                : mode === 'login'
                ? 'تسجيل الدخول'
                : 'إنشاء الحساب'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--bg);
          padding: var(--space-6);
        }

        .login-card {
          width: 100%;
          max-width: 440px;
          background-color: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
          overflow: hidden;
        }

        .login-header {
          padding: var(--space-8) var(--space-6) var(--space-6);
          text-align: center;
          background-color: var(--stone-800);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        .login-logo {
          margin-bottom: var(--space-4);
        }

        .login-title {
          font-size: var(--text-2xl);
          font-weight: 700;
          color: #f7f6f3;
          margin: 0 0 var(--space-2) 0;
        }

        .login-subtitle {
          font-size: var(--text-sm);
          color: var(--stone-500);
          margin: 0;
        }

        .login-tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
        }

        .login-tab {
          flex: 1;
          padding: var(--space-4) var(--space-4);
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-muted);
          background-color: transparent;
          border: none;
          cursor: pointer;
          transition: color var(--transition-base);
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
          font-family: var(--sans);
        }

        .login-tab:hover {
          color: var(--text-h);
        }

        .login-tab--active {
          color: var(--amber) !important;
          border-bottom-color: var(--amber) !important;
        }

        .login-body {
          padding: var(--space-6);
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }

        .login-form-title {
          font-size: var(--text-lg);
          font-weight: 700;
          color: var(--text-h);
          margin: 0;
          text-align: center;
        }

        .login-form-desc {
          font-size: var(--text-sm);
          color: var(--text-muted);
          margin: 0;
          text-align: center;
          margin-top: calc(var(--space-1) * -1);
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .login-label {
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--text-h);
          text-align: right;
        }

        .login-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          right: 12px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .login-submit {
          width: 100%;
          margin-top: var(--space-2);
          background-color: var(--amber) !important;
        }

        .login-submit:hover:not(:disabled) {
          background-color: var(--amber-dark) !important;
        }
      `}</style>
    </div>
  );
}

export default LoginPage;
