import { InstantProvider, useAuth } from '@instantdb/react';
import { clientDb } from './lib/clientDb';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';

function AppRouter() {
  const { isLoading, user, error } = useAuth();

  if (isLoading) {
    return (
      <div style={styles.centered}>
        <p style={styles.loadingText}>جارٍ التحميل...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.centered}>
        <p style={styles.errorText}>حدث خطأ: {error.message}</p>
      </div>
    );
  }

  if (user) {
    return <Dashboard />;
  }

  return <LoginPage />;
}

function App() {
  return (
    <InstantProvider db={clientDb}>
      <AppRouter />
    </InstantProvider>
  );
}

const styles: Record<string, React.CSSProperties> = {
  centered: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
  },
  loadingText: {
    fontSize: '16px',
    color: '#6b6375',
  },
  errorText: {
    fontSize: '16px',
    color: '#DC2626',
  },
};

export default App;
