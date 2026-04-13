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
      {/* Decorative elements */}
      <div className="login-decoration login-decoration-1" />
      <div className="login-decoration login-decoration-2" />
      <div className="login-decoration login-decoration-3" />
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="44" height="44" rx="12" fill="#fef3c7"/>
              <rect x="2" y="2" width="44" height="44" rx="12" stroke="#d97706" strokeWidth="2"/>
              <path d="M12 36V12L36 36" stroke="#d97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M36 12V36" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round"/>
              <circle cx="12" cy="12" r="4" fill="#d97706"/>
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

    </div>
  );
}

export default LoginPage;
