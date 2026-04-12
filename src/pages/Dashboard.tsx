import { useAuth } from '../lib/useAuth';
import { clientDb } from '../lib/clientDb';
import { Users } from 'lucide-react';

export function Dashboard() {
  const { user, role } = useAuth();

  const handleLogout = async () => {
    await clientDb.auth.signOut();
    window.location.href = '/login';
  };

  const handleUsersClick = () => {
    window.location.href = '/admin/users';
  };

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <h1 style={styles.title}>لوحة التحكم</h1>
        <div style={styles.userInfo}>
          {role === 'admin' && (
            <button onClick={handleUsersClick} style={styles.usersButton}>
              <Users size={16} />
              إدارة المستخدمين
            </button>
          )}
          <span style={styles.userEmail}>{user?.email}</span>
          <span style={styles.roleBadge}>
            {role === 'employee' ? 'موظف' : role === 'admin' ? 'مدير النظام' : 'مدير'}
          </span>
          <button onClick={handleLogout} style={styles.logoutButton}>
            تسجيل الخروج
          </button>
        </div>
      </header>
      <main style={styles.main}>
        <p style={styles.welcomeText}>
          مرحباً بك في نظام تتبع مكتب هندسي
        </p>
        <p style={styles.implementationText}>
          سيتم تنفيذ لوحة التحكم في خطة قادمة
        </p>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#F8FAFC',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E5E4E7',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: 0,
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userEmail: {
    fontSize: '14px',
    color: '#6b6375',
  },
  roleBadge: {
    padding: '4px 10px',
    fontSize: '12px',
    fontWeight: 600,
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    borderRadius: '12px',
  },
  usersButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#FFFFFF',
    backgroundColor: '#7C3AED',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  logoutButton: {
    padding: '8px 14px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#DC2626',
    backgroundColor: '#FFFFFF',
    border: '1px solid #DC2626',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  main: {
    padding: '24px',
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: '18px',
    color: '#08060d',
    margin: '0 0 8px 0',
  },
  implementationText: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
  },
};

export default Dashboard;
