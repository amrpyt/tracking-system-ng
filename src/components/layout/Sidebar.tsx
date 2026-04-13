import { useAuth } from '../../lib/useAuth';
import { supabase } from '../../lib/supabase';
import {
  LayoutDashboard,
  Users,
  FileText,
  Upload,
  UserCog,
  LogOut,
  Home,
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const navItems = [
  { path: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { path: '/', label: 'الرئيسية', icon: Home },
  { path: '/clients', label: 'العملاء', icon: Users },
  { path: '/permits', label: 'الأذونات', icon: FileText },
  { path: '/import', label: 'استيراد CSV', icon: Upload },
];

export function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  const { user, role } = useAuth();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.hash = '/';
  };

  return (
    <aside style={styles.sidebar} dir="rtl">
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logoMark}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="4" fill="var(--accent)" opacity="0.15"/>
            <rect x="3" y="3" width="18" height="18" rx="4" stroke="var(--accent)" strokeWidth="1.5"/>
            <path d="M8 12h8M12 8v8" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div style={styles.appName}>
          <span style={styles.appNameTitle}>نظام التتبع</span>
          <span style={styles.appNameSub}>مكتب هندسي</span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        <div style={styles.navSection}>
          {navItems.map((item) => {
            const isActive = currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(item.path));
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                style={{
                  ...styles.navItem,
                  ...(isActive ? styles.navItemActive : {}),
                }}
                className={isActive ? 'sidebar-nav-active' : ''}
              >
                <Icon size={18} style={styles.navIcon} />
                <span style={styles.navLabel}>{item.label}</span>
                {isActive && <div style={styles.activeIndicator} />}
              </button>
            );
          })}
        </div>

        {/* Admin section */}
        {role === 'admin' && (
          <div style={styles.navSection}>
            <div style={styles.navDivider} />
            <button
              onClick={() => onNavigate('/admin/users')}
              style={{
                ...styles.navItem,
                ...(currentPath === '/admin/users' ? styles.navItemActive : {}),
              }}
            >
              <UserCog size={18} style={styles.navIcon} />
              <span style={styles.navLabel}>إدارة المستخدمين</span>
            </button>
          </div>
        )}
      </nav>

      {/* User footer */}
      <div style={styles.footer}>
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>
            {(user?.email ?? '?')[0].toUpperCase()}
          </div>
          <div style={styles.userDetails}>
            <span style={styles.userEmail}>{user?.email}</span>
            <span style={styles.userRole}>
              {role === 'employee' ? 'موظف' : role === 'admin' ? 'مدير النظام' : 'مدير'}
            </span>
          </div>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn} title="تسجيل الخروج">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    width: 'var(--sidebar-width)',
    backgroundColor: 'var(--bg)',
    borderLeft: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-6) var(--space-4)',
    borderBottom: '1px solid var(--border)',
  },
  logoMark: {
    flexShrink: 0,
  },
  appName: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  appNameTitle: {
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    color: 'var(--text-h)',
    lineHeight: 1.2,
  },
  appNameSub: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
    lineHeight: 1.2,
  },
  nav: {
    flex: 1,
    padding: 'var(--space-4) var(--space-3)',
    overflowY: 'auto',
  },
  navSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1)',
  },
  navDivider: {
    height: 1,
    backgroundColor: 'var(--border)',
    margin: 'var(--space-3) 0',
  },
  navItem: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-3) var(--space-4)',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    color: 'var(--text)',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    textAlign: 'right',
    width: '100%',
    fontFamily: 'inherit',
  },
  navItemActive: {
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
  },
  navIcon: {
    flexShrink: 0,
  },
  navLabel: {
    flex: 1,
  },
  activeIndicator: {
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 3,
    height: '60%',
    backgroundColor: 'var(--accent)',
    borderRadius: 'var(--radius-full)',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-4)',
    borderTop: '1px solid var(--border)',
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-3)',
    flex: 1,
    minWidth: 0,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    flexShrink: 0,
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    minWidth: 0,
  },
  userEmail: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-h)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  userRole: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text)',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 'var(--radius-md)',
    border: 'none',
    backgroundColor: 'transparent',
    color: 'var(--text)',
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    flexShrink: 0,
  },
};

// Add hover styles via CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = `
.sidebar-nav-active {
  color: var(--accent) !important;
  background-color: var(--accent-bg) !important;
}

button:hover:not(.sidebar-nav-active) {
  background-color: rgba(0, 0, 0, 0.04);
}

.logoutBtn:hover {
  background-color: var(--error-bg) !important;
  color: var(--error) !important;
}
`;
document.head.appendChild(styleSheet);

export default Sidebar;
