import { useState } from 'react';
import { clientDb, id } from '../lib/clientDb';

type AuthMode = 'login' | 'signup';
type Step = 'email' | 'code' | 'role';

const REMEMBER_EMAIL_KEY = 'remembered_email';

export function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(() => localStorage.getItem(REMEMBER_EMAIL_KEY) || '');
  const [code, setCode] = useState('');
  const [role, setRole] = useState<'employee' | 'manager'>('employee');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => localStorage.getItem(REMEMBER_EMAIL_KEY) !== null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await clientDb.auth.sendMagicCode({ email });
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
      setCodeSent(true);
      setStep('code');
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء إرسال الرمز');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { user, created } = await clientDb.auth.signInWithMagicCode({
        email,
        code,
      });

      if (created && mode === 'signup') {
        // New user — need to set role
        await clientDb.transact([
          clientDb.tx.$users[user.id].update({ role }),
        ]);
      }

      // Redirect to dashboard
      window.location.href = '/';
    } catch (err: any) {
      if (err.message?.includes('Invalid code') || err.message?.includes('wrong')) {
        setError('الرمز غير صحيح. يرجى المحاولة مرة أخرى.');
      } else {
        setError(err.message || 'حدث خطأ أثناء التحقق');
      }
      setIsLoading(false);
    }
  };

  const handleRoleSelect = async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Set role on current user
      const auth = await clientDb.getAuth();
      if (auth?.user) {
        await clientDb.transact([
          clientDb.tx.$users[auth.user.id].update({ role }),
        ]);
      }
      window.location.href = '/';
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ الدور');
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
            onClick={() => { setMode('login'); setStep('email'); setCodeSent(false); setError(null); }}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(mode === 'signup' ? styles.tabActive : {}),
            }}
            onClick={() => { setMode('signup'); setStep('email'); setCodeSent(false); setError(null); }}
          >
            إنشاء حساب
          </button>
        </div>

        <div style={styles.formContainer}>
          {step === 'email' && (
            <form onSubmit={handleSendCode} style={styles.form}>
              <h2 style={styles.stepTitle}>
                {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
              </h2>
              <p style={styles.stepDesc}>
                {mode === 'login'
                  ? 'أدخل بريدك الإلكتروني لإرسال رمز التحقق'
                  : 'أدخل بريدك الإلكتروني للتسجيل'}
              </p>

              {error && (
                <div style={styles.errorBanner} role="alert">
                  {error}
                </div>
              )}

              <div style={styles.field}>
                <label htmlFor="email" style={styles.label}>
                  البريد الإلكتروني
                </label>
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

              <div style={styles.field}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={styles.checkbox}
                  />
                  <span style={styles.checkboxText}>تذكرني</span>
                </label>
              </div>

              <button type="submit" style={styles.submitButton} disabled={isLoading}>
                {isLoading ? 'جارٍ الإرسال...' : 'إرسال رمز التحقق'}
              </button>
            </form>
          )}

          {step === 'code' && (
            <form onSubmit={handleVerifyCode} style={styles.form}>
              <h2 style={styles.stepTitle}>أدخل رمز التحقق</h2>
              <p style={styles.stepDesc}>
                تم إرسال رمز مكون من 6 أرقام إلى <strong>{email}</strong>
              </p>

              {error && (
                <div style={styles.errorBanner} role="alert">
                  {error}
                </div>
              )}

              <div style={styles.field}>
                <label htmlFor="code" style={styles.label}>
                  رمز التحقق
                </label>
                <input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  style={{ ...styles.input, ...styles.codeInput }}
                  placeholder="000000"
                  maxLength={6}
                  autoFocus
                />
              </div>

              <button type="submit" style={styles.submitButton} disabled={isLoading || code.length < 6}>
                {isLoading ? 'جارٍ التحقق...' : 'تحقق وتسجيل الدخول'}
              </button>

              <button
                type="button"
                style={styles.backButton}
                onClick={() => { setStep('email'); setCode(''); setError(null); }}
              >
                تغيير البريد الإلكتروني
              </button>
            </form>
          )}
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
  input: {
    padding: '10px 12px',
    fontSize: '16px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    color: '#08060d',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    textAlign: 'right' as const,
  },
  codeInput: {
    letterSpacing: '8px',
    fontSize: '24px',
    textAlign: 'center' as const,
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
  backButton: {
    background: 'none',
    border: 'none',
    color: '#6b6375',
    cursor: 'pointer',
    fontSize: '14px',
    textDecoration: 'underline',
    padding: '4px',
    textAlign: 'center',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  checkboxText: {
    fontSize: '14px',
    color: '#08060d',
    userSelect: 'none' as const,
  },
};

export default LoginPage;
