import { useState } from 'react';
import { clientDb } from '../lib/clientDb';
import { useAuth } from '../lib/useAuth';
import { Users, ChevronDown } from 'lucide-react';

interface UsersPageProps {
  onNavigate?: (path: string) => void;
}

export function UsersPage({ onNavigate }: UsersPageProps) {
  const { user: currentUser, role: currentUserRole } = useAuth();
  const [changingUserId, setChangingUserId] = useState<string | null>(null);

  const { data, isLoading } = clientDb.useQuery({ users: {} });
  const users = data?.users || [];

  const handleRoleChange = async (userId: string, newRole: string) => {
    setChangingUserId(userId);
    try {
      await clientDb.transact(
        clientDb.tx.$users[userId].update({ role: newRole })
      );
    } catch (err) {
      console.error('Failed to update role:', err);
    } finally {
      setChangingUserId(null);
    }
  };

  const getRoleBadgeStyle = (role: string | undefined | null) => {
    if (role === 'employee') {
      return { backgroundColor: '#2563EB', color: '#FFFFFF' };
    }
    if (role === 'manager') {
      return { backgroundColor: '#16A34A', color: '#FFFFFF' };
    }
    if (role === 'admin') {
      return { backgroundColor: '#7C3AED', color: '#FFFFFF' };
    }
    return { backgroundColor: '#6B6375', color: '#FFFFFF' };
  };

  const getRoleLabel = (role: string | undefined | null) => {
    if (role === 'employee') return 'موظف';
    if (role === 'manager') return 'مدير';
    if (role === 'admin') return 'مدير النظام';
    return 'غير محدد';
  };

  const formatDate = (timestamp: number | undefined) => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={styles.container} dir="rtl">
      <header style={styles.header}>
        <h1 style={styles.title}>إدارة المستخدمين</h1>
      </header>

      <main style={styles.main}>
        {isLoading ? (
          <div style={styles.loadingContainer}>
            <p style={styles.loadingText}>جارٍ التحميل...</p>
          </div>
        ) : users.length === 0 ? (
          <div style={styles.emptyState}>
            <h2 style={styles.emptyHeading}>لا يوجد مستخدمين</h2>
            <p style={styles.emptyBody}>لم يتم العثور على مستخدمين في النظام.</p>
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>البريد الإلكتروني</th>
                  <th style={styles.th}>الدور</th>
                  <th style={styles.th}>تاريخ الإنشاء</th>
                  {currentUserRole === 'admin' && (
                    <th style={styles.th}>تغيير الدور</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.email}>{user.email || '-'}</span>
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...getRoleBadgeStyle(user.role),
                        }}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.date}>
                        {formatDate(user.serverCreatedAt)}
                      </span>
                    </td>
                    {currentUserRole === 'admin' && (
                      <td style={styles.td}>
                        <div style={styles.selectWrapper}>
                          <select
                            style={styles.select}
                            value={user.role || ''}
                            onChange={(e) =>
                              handleRoleChange(user.id, e.target.value)
                            }
                            disabled={changingUserId === user.id}
                          >
                            <option value="employee">موظف</option>
                            <option value="manager">مدير</option>
                            <option value="admin">مدير النظام</option>
                          </select>
                          <ChevronDown
                            size={14}
                            style={styles.selectIcon}
                          />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
  main: {
    padding: '24px',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '48px',
  },
  loadingText: {
    fontSize: '14px',
    color: '#6b6375',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    textAlign: 'center' as const,
  },
  emptyHeading: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#08060d',
    margin: '0 0 8px 0',
  },
  emptyBody: {
    fontSize: '14px',
    color: '#6b6375',
    margin: 0,
    maxWidth: '300px',
  },
  tableContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '14px 16px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#6B6375',
    textAlign: 'right' as const,
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E5E4E7',
  },
  tr: {
    borderBottom: '1px solid #E5E4E7',
  },
  td: {
    padding: '14px 16px',
    fontSize: '14px',
    color: '#08060d',
  },
  email: {
    fontFamily: 'inherit',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 10px',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '12px',
  },
  date: {
    fontVariantNumeric: 'tabular-nums',
    fontFamily: 'inherit',
  },
  selectWrapper: {
    position: 'relative' as const,
    display: 'inline-block',
  },
  select: {
    appearance: 'none' as const,
    padding: '6px 28px 6px 12px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#08060d',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E5E4E7',
    borderRadius: '6px',
    cursor: 'pointer',
    outline: 'none',
    fontFamily: 'inherit',
  },
  selectIcon: {
    position: 'absolute' as const,
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none' as const,
    color: '#6B6375',
  },
};

export default UsersPage;
