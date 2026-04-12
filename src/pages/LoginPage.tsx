import { useState } from 'react';
import { LoginForm } from '../components/auth/LoginForm';
import { SignupForm } from '../components/auth/SignupForm';

type AuthMode = 'login' | 'signup';

export function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login');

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
            onClick={() => setMode('login')}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(mode === 'signup' ? styles.tabActive : {}),
            }}
            onClick={() => setMode('signup')}
          >
            إنشاء حساب
          </button>
        </div>

        <div style={styles.formContainer}>
          {mode === 'login' ? (
            <LoginForm
              onSignupClick={() => setMode('signup')}
              onSuccess={() => {
                window.location.href = '/';
              }}
            />
          ) : (
            <SignupForm
              onLoginClick={() => setMode('login')}
              onSuccess={() => {
                window.location.href = '/';
              }}
            />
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
};

export default LoginPage;
