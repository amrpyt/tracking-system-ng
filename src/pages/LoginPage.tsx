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

        // Auto-create profile for new user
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

        // Ensure profile exists with role (fallback for existing users)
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

        // Clear ALL stale Supabase cookies before redirect — cookie supersedes localStorage session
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
    <div style={styles.container} dir="rtl">
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.appName}>نظام تتبع مكتب هندسي</h1>
          <p style={styles.tagline}>إدارة تصاريح الحفر والأجهزة</p>
        </div>

        <div style={styles.tabs}>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(mode === 'login' ? styles.tabActive : {}),
            }}
            onClick={() => { setMode('login'); setError(null); setSuccessMessage(null); }}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(mode === 'signup' ? styles.tabActive : {}),
            }}
            onClick={() => { setMode('signup'); setError(null); setSuccessMessage(null); }}
          >
            إنشاء حساب
          </button>
        </div>

        <div style={styles.formContainer}>
          <form onSubmit={handleSubmit} style={styles.form}>
            <h2 style={styles.stepTitle}>
              {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
            </h2>
            <p style={styles.stepDesc}>
              {mode === 'login'
                ? 'أدخل بريدك الإلكتروني وكلمة المرور'
                : 'أنشئ حسابًا جديدًا للمتابعة'}
            </p>

            {error && (
              <div style={styles.errorBanner} role="alert">
                {error}
              </div>
            )}

            {successMessage && (
              <div style={styles.successBanner} role="status">
                {successMessage}
              </div>
            )}

            <div style={styles.field}>
              <label htmlFor="email" style={styles.label}>
                البريد الإلكتروني
              </label>
              <div style={styles.inputWrapper}>
                <User size={16} style={styles.inputIcon} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={styles.input}
                  placeholder="example@domain.com"
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div style={styles.field}>
              <label htmlFor="password" style={styles.label}>
                كلمة المرور
              </label>
              <div style={styles.inputWrapper}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  style={styles.input}
                  placeholder={mode === 'signup' ? '6 أحرف على الأقل' : '••••••••'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </div>
            </div>

            <button type="submit" style={styles.submitButton} disabled={isLoading}>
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

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  header: {
    padding: '32px 24px 16px',
    textAlign: 'center',
    borderBottom: '1px solid #E5E4E7',
  },
  appName: {
    fontSize: '24px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 4px 0',
  },
  tagline: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #E5E4E7',
  },
  tab: {
    flex: 1,
    padding: '14px 16px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#6b6375',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'color 0.15s, background-color 0.15s',
    borderBottom: '2px solid transparent',
    marginBottom: '-1px',
  },
  tabActive: {
    color: '#2563EB',
    borderBottomColor: '#2563EB',
  },
  formContainer: {
    padding: '24px',
    display: 'flex',
    justifyContent: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%',
    maxWidth: '400px',
  },
  stepTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
    textAlign: 'center',
  },
  stepDesc: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
    textAlign: 'center',
  },
  errorBanner: {
    padding: '12px 16px',
    backgroundColor: '#FEF2F2',
    border: '1px solid #DC2626',
    borderRadius: '8px',
    color: '#DC2626',
    fontSize: '14px',
    textAlign: 'right' as const,
  },
  successBanner: {
    padding: '12px 16px',
    backgroundColor: '#F0FDF4',
    border: '1px solid #16A34A',
    borderRadius: '8px',
    color: '#16A34A',
    fontSize: '14px',
    textAlign: 'right' as const,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 400,
    color: '#08060d',
    textAlign: 'right' as const,
  },
  inputWrapper: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute' as const,
    right: '12px',
    color: '#6b6375',
    pointerEvents: 'none' as const,
  },
  input: {
    padding: '10px 12px',
    paddingRight: '36px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    color: '#08060d',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    textAlign: 'right' as const,
    width: '100%',
  },
  submitButton: {
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    opacity: 1,
    transition: 'background-color 0.15s',
    marginTop: '8px',
  },
};

export default LoginPage;