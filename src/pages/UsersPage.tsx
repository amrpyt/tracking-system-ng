import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/useAuth';
import { ChevronDown, UserCog } from 'lucide-react';
import type { UserRecord, UserRole } from '../lib/types';

export function UsersPage() {
  const { role: currentUserRole } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [changingUserId, setChangingUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });

      if (!error && data) {
        setUsers(data as UserRecord[]);
      }
      setIsLoading(false);
    };

    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setChangingUserId(userId);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error('Failed to update role:', err);
    } finally {
      setChangingUserId(null);
    }
  };

  const getRoleBadgeClass = (role: string | undefined | null): string => {
    if (role === 'employee') return 'badge badge-info';
    if (role === 'manager') return 'badge badge-success';
    if (role === 'admin') return 'badge badge-accent';
    return 'badge badge-neutral';
  };

  const getRoleLabel = (role: string | undefined | null): string => {
    if (role === 'employee') return 'موظف';
    if (role === 'manager') return 'مدير';
    if (role === 'admin') return 'مدير النظام';
    return 'غير محدد';
  };

  const formatDate = (timestamp: string | undefined): string => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={styles.container}>
      <header className="page-header">
        <h1 className="page-title">إدارة المستخدمين</h1>
      </header>

      <main className="page-content">
        {isLoading ? (
          <div style={styles.loadingContainer}>
            <div className="spinner" />
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <UserCog size={48} className="empty-state-icon" />
            <h2 className="empty-state-title">لا يوجد مستخدمين</h2>
            <p className="empty-state-body">لم يتم العثور على مستخدمين في النظام.</p>
          </div>
        ) : (
          <div className="card" style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>البريد الإلكتروني</th>
                  <th style={styles.th}>الدور</th>
                  <th style={styles.th}>تاريخ الإنشاء</th>
                  {currentUserRole === 'admin' && <th style={styles.th}>تغيير الدور</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td style={styles.td}>
                      <span>{user.email || '-'}</span>
                    </td>
                    <td style={styles.td}>
                      <span className={getRoleBadgeClass(user.role)}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.date}>{formatDate(user.created_at)}</span>
                    </td>
                    {currentUserRole === 'admin' && (
                      <td style={styles.td}>
                        <div style={styles.selectWrapper}>
                          <select
                            className="input select"
                            style={styles.selectInput}
                            value={user.role || ''}
                            onChange={(e) =>
                              handleRoleChange(user.id, e.target.value as UserRole)
                            }
                            disabled={changingUserId === user.id}
                          >
                            <option value="employee">موظف</option>
                            <option value="manager">مدير</option>
                            <option value="admin">مدير النظام</option>
                          </select>
                          <ChevronDown size={14} style={styles.selectIcon} />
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
    backgroundColor: 'var(--bg)',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 'var(--space-12)',
  },
  tableCard: {
    overflow: 'hidden',
    padding: 0,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: 'var(--space-4)',
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    color: 'var(--text)',
    textAlign: 'right' as const,
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderBottom: '1px solid var(--border)',
  },
  td: {
    padding: 'var(--space-4)',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-h)',
    borderBottom: '1px solid var(--border)',
  },
  date: {
    fontVariantNumeric: 'tabular-nums',
    fontFamily: 'inherit',
  },
  selectWrapper: {
    position: 'relative' as const,
    display: 'inline-block',
  },
  selectInput: {
    paddingLeft: 'var(--space-10)',
    minWidth: '140px',
  },
  selectIcon: {
    position: 'absolute' as const,
    right: 'var(--space-3)',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none' as const,
    color: 'var(--text)',
  },
};

export default UsersPage;
