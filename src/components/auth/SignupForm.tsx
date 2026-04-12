import { useState } from 'react';
import { clientDb } from '../../lib/clientDb';

type Role = 'employee' | 'manager';

interface SignupFormProps {
  onSuccess?: () => void;
  onLoginClick?: () => void;
}

export function SignupForm({ onSuccess, onLoginClick }: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<Role>('employee');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('كلمات المرور غير متطابقة');
      return;
    }

    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
      return;
    }

    setIsLoading(true);

    try {
      const { user, created, error: authError } = await clientDb.auth.signUp({
        email,
        password,
        extraFields: { role },
      });

      if (authError) {
        setError(authError.message || 'حدث خطأ أثناء التسجيل');
        return;
      }

      if (created) {
        onSuccess?.();
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form} dir="rtl">
      <h2 style={styles.title}>إنشاء حساب جديد</h2>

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
          autoComplete="new-password"
          minLength={8}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="confirmPassword" style={styles.label}>
          تأكيد كلمة المرور
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          style={styles.input}
          placeholder="••••••••"
          autoComplete="new-password"
        />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>الدور</label>
        <div style={styles.roleGroup}>
          <label style={styles.radioLabel}>
            <input
              type="radio"
              name="role"
              value="employee"
              checked={role === 'employee'}
              onChange={() => setRole('employee')}
              style={styles.radioInput}
            />
            <span style={styles.radioText}>
              <span style={styles.roleTitle}>موظف</span>
              <span style={styles.roleDesc}>يستطيع إنشاء وتعديل التصاريح</span>
            </span>
          </label>
          <label style={styles.radioLabel}>
            <input
              type="radio"
              name="role"
              value="manager"
              checked={role === 'manager'}
              onChange={() => setRole('manager')}
              style={styles.radioInput}
            />
            <span style={styles.radioText}>
              <span style={styles.roleTitle}>مدير</span>
              <span style={styles.roleDesc}>للعرض فقط بدون تعديل</span>
            </span>
          </label>
        </div>
      </div>

      <button type="submit" style={styles.submitButton} disabled={isLoading}>
        {isLoading ? 'جارٍ التسجيل...' : 'إنشاء حساب'}
      </button>

      <p style={styles.loginLink}>
        لديك حساب بالفعل؟{' '}
        <button type="button" onClick={onLoginClick} style={styles.linkButton}>
          تسجيل الدخول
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
  roleGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '12px',
    border: '1px solid #E5E4E7',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'border-color 0.15s, background-color 0.15s',
    backgroundColor: '#FFFFFF',
  },
  radioInput: {
    marginTop: '4px',
    accentColor: '#2563EB',
  },
  radioText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  roleTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#08060d',
  },
  roleDesc: {
    fontSize: '12px',
    color: '#6b6375',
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
  loginLink: {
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

export default SignupForm;
