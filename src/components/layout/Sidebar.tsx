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
    <aside className="sidebar" dir="rtl">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect x="2" y="2" width="32" height="32" rx="6" stroke="#c8973e" strokeWidth="1.5"/>
            <path d="M10 26V10L26 26" stroke="#c8973e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M26 10V26" stroke="#e8c076" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="10" cy="10" r="2.5" fill="#c8973e"/>
          </svg>
        </div>
        <div className="sidebar-brand">
          <span className="sidebar-brand-title">نظام التتبع</span>
          <span className="sidebar-brand-sub">مكتب هندسي</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="sidebar-nav-section">
          {navItems.map((item) => {
            const isActive = currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(item.path));
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`sidebar-nav-item ${isActive ? 'sidebar-nav-item--active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive && <div className="sidebar-nav-indicator" />}
              </button>
            );
          })}
        </div>

        {/* Admin section */}
        {role === 'admin' && (
          <div className="sidebar-nav-section">
            <div className="sidebar-nav-divider" />
            <button
              onClick={() => onNavigate('/admin/users')}
              className={`sidebar-nav-item ${currentPath === '/admin/users' ? 'sidebar-nav-item--active' : ''}`}
            >
              <UserCog size={18} />
              <span>إدارة المستخدمين</span>
              {currentPath === '/admin/users' && <div className="sidebar-nav-indicator" />}
            </button>
          </div>
        )}
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {(user?.email ?? '?')[0].toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-email">{user?.email}</span>
            <span className="sidebar-user-role">
              {role === 'employee' ? 'موظف' : role === 'admin' ? 'مدير النظام' : 'مدير'}
            </span>
          </div>
        </div>
        <button onClick={handleLogout} className="sidebar-logout" title="تسجيل الخروج">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

// Scoped styles injected once
const sidebarStyles = document.createElement('style');
sidebarStyles.textContent = `
.sidebar {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background-color: #2e2b27;
  display: flex;
  flex-direction: column;
  z-index: 100;
  overflow: hidden;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-6) var(--space-4);
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.sidebar-logo {
  flex-shrink: 0;
}

.sidebar-brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-brand-title {
  font-size: var(--text-base);
  font-weight: 700;
  color: #f7f6f3;
  line-height: 1.2;
  font-family: var(--heading);
}

.sidebar-brand-sub {
  font-size: var(--text-xs);
  color: #8a857a;
  line-height: 1.2;
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-4) var(--space-3);
  overflow-y: auto;
}

.sidebar-nav-section {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-nav-divider {
  height: 1px;
  background-color: rgba(255,255,255,0.08);
  margin: var(--space-3) 0;
}

.sidebar-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm);
  font-weight: 500;
  color: #c5c1b8;
  background-color: transparent;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-base);
  text-align: right;
  width: 100%;
  font-family: var(--sans);
}

.sidebar-nav-item:hover {
  background-color: rgba(255,255,255,0.06);
  color: #f7f6f3;
}

.sidebar-nav-item--active {
  background-color: rgba(200, 151, 62, 0.15) !important;
  color: #e8c076 !important;
}

.sidebar-nav-indicator {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 60%;
  background-color: #c8973e;
  border-radius: var(--radius-full);
}

.sidebar-footer {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-top: 1px solid rgba(255,255,255,0.08);
  background-color: rgba(0,0,0,0.15);
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex: 1;
  min-width: 0;
}

.sidebar-user-avatar {
  width: 36;
  height: 36;
  border-radius: var(--radius-full);
  background-color: rgba(200, 151, 62, 0.2);
  color: #e8c076;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-sm);
  font-weight: 700;
  flex-shrink: 0;
  border: 1px solid rgba(200, 151, 62, 0.3);
}

.sidebar-user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.sidebar-user-email {
  font-size: var(--text-xs);
  color: #dedad4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-user-role {
  font-size: var(--text-xs);
  color: #8a857a;
}

.sidebar-logout {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  border: none;
  background-color: transparent;
  color: #8a857a;
  cursor: pointer;
  transition: all var(--transition-base);
  flex-shrink: 0;
}

.sidebar-logout:hover {
  background-color: rgba(192, 57, 43, 0.15) !important;
  color: #f5b8b2 !important;
}
`;
document.head.appendChild(sidebarStyles);

export default Sidebar;
