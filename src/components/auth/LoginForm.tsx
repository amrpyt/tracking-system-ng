import { useState } from 'react';
import { clientDb } from '../../lib/clientDb';

interface LoginFormProps {
  onSuccess?: () => void;
  onSignupClick?: () => void;
}

export function LoginForm({ onSuccess, onSignupClick }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { user, error: authError } = await clientDb.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        if (authError.message?.includes('Invalid email or password')) {
          setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
        } else {
          setError(authError.message || 'حدث خطأ أثناء تسجيل الدخول');
        }
        return;
      }

      onSuccess?.();
    } catch (err) {
      setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form} dir="rtl">
      <h2 style={styles.title}>تسجيل الدخول</h2>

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
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="password" style={styles.label}>
          كلمة المرور
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>

      <button type="submit" style={styles.submitButton} disabled={isLoading}>
        {isLoading ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
      </button>

      <p style={styles.signupLink}>
        ليس لديك حساب؟{' '}
        <button type="button" onClick={onSignupClick} style={styles.linkButton}>
          إنشاء حساب جديد
        </button>
      </p>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%',
    maxWidth: '400px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 8px 0',
    textAlign: 'center' as const,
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
  submitButton: {
    padding: '12px 16px',
    fontSize: '16px',
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#2563EB',
    border: 'none',
    borderRadius: '8px',
    cursor: isLoading ? 'not-allowed' : 'pointer',
    opacity: isLoading ? 0.7 : 1,
    transition: 'background-color 0.15s',
    marginTop: '8px',
  },
  signupLink: {
    fontSize: '14px',
    color: '#6b6375',
    textAlign: 'center' as const,
    margin: 0,
  },
  linkButton: {
    background: 'none',
    border: 'none',
    color: '#2563EB',
    cursor: 'pointer',
    fontSize: '14px',
    textDecoration: 'underline',
    padding: 0,
  },
};

export default LoginForm;
