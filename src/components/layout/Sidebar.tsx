import {
  LayoutDashboard,
  Users,
  FileText,
  Upload,
  ShieldCheck,
  UserCog,
  LogOut,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/useAuth';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const mainNav = [
  { path: '/', label: 'لوحة التحكم', icon: LayoutDashboard },
  { path: '/clients', label: 'العملاء', icon: Users },
  { path: '/permits', label: 'الأذونات', icon: FileText },
  { path: '/import', label: 'استيراد البيانات', icon: Upload },
];

export function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  const { user, role } = useAuth();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.hash = '/';
  };

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <aside className="sidebar" aria-label="القائمة الرئيسية">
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
          {mainNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`sidebar-nav-item ${isActive(item.path) ? 'sidebar-nav-item--active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive(item.path) && <div className="sidebar-nav-indicator" />}
              </button>
            );
          })}
        </div>

        {/* Admin section */}
        {role === 'admin' && (
          <div className="sidebar-nav-section">
            <div className="sidebar-nav-divider" />
            <button
              onClick={() => onNavigate('/dashboard/super')}
              className={`sidebar-nav-item ${currentPath === '/dashboard/super' ? 'sidebar-nav-item--active' : ''}`}
            >
              <ShieldCheck size={18} />
              <span>اللوحة الشاملة</span>
              {currentPath === '/dashboard/super' && <div className="sidebar-nav-indicator" />}
            </button>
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

export default Sidebar;
