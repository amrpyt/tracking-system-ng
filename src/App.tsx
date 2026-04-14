import { useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from './lib/useAuth';
import { ErrorBoundary } from './lib/ErrorBoundary';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { ClientsPage } from './pages/ClientsPage';
import { ClientProfilePage } from './pages/ClientProfilePage';
import { ImportPage } from './pages/ImportPage';
import { PermitsPage } from './pages/PermitsPage';
import { PermitDetailPage } from './pages/PermitDetailPage';
import { DevicePermitFormPage } from './pages/DevicePermitFormPage';
import { ExcavationPermitFormPage } from './pages/ExcavationPermitFormPage';
import { UsersPage } from './pages/UsersPage';
import { SuperDashboardPage } from './pages/SuperDashboardPage';
import { Sidebar } from './components/layout/Sidebar';
import { matchRoute, type RouteDefinition, useRouter } from './lib/router';
import './App.css';

// ── Mobile Nav Overlay ──────────────────────────────────────────────────────

function MobileNav({
  currentPath,
  onNavigate,
  onClose,
}: {
  currentPath: string;
  onNavigate: (path: string) => void;
  onClose: () => void;
}) {
  const { user, role } = useAuth();

  const mainItems = [
    { path: '/', label: 'لوحة التحكم' },
    { path: '/clients', label: 'العملاء' },
    { path: '/permits', label: 'الأذونات' },
    { path: '/import', label: 'استيراد البيانات' },
  ];

  const adminItems = [
    { path: '/dashboard/super', label: 'لوحة الشاملة' },
    { path: '/admin/users', label: 'إدارة المستخدمين' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  const handleNav = (path: string) => {
    onNavigate(path);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="nav-overlay nav-overlay--open"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in panel */}
      <div className="nav-mobile-sidebar nav-mobile-sidebar--open" role="dialog" aria-modal="true" aria-label="القائمة">
        <button className="nav-close" onClick={onClose} aria-label="إغلاق القائمة">
          <X size={22} />
        </button>

        <nav className="nav-mobile-nav">
          {mainItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className={`nav-mobile-item${isActive(item.path) ? ' nav-mobile-item--active' : ''}`}
            >
              {item.label}
              {isActive(item.path) && (
                <span className="nav-mobile-indicator" aria-hidden="true" />
              )}
            </button>
          ))}

          {role === 'admin' && (
            <>
              <div className="sidebar-nav-divider" style={{ margin: '8px 0' }} />
              {adminItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  className={`nav-mobile-item${isActive(item.path) ? ' nav-mobile-item--active' : ''}`}
                >
                  {item.label}
                  {isActive(item.path) && (
                    <span className="nav-mobile-indicator" aria-hidden="true" />
                  )}
                </button>
              ))}
            </>
          )}
        </nav>

        <div className="nav-mobile-footer">
          <div className="sidebar-user-avatar" style={{ width: 32, height: 32 }}>
            {(user?.email ?? '?')[0].toUpperCase()}
          </div>
          <span className="nav-mobile-footer-email">{user?.email}</span>
        </div>
      </div>
    </>
  );
}

// ── App Router ─────────────────────────────────────────────────────────────

function AppRouter() {
  const routes = useMemo<RouteDefinition[]>(
    () => [
      { path: '/' },
      { path: '/clients' },
      { path: '/clients/:id' },
      { path: '/dashboard' },
      { path: '/import' },
      { path: '/permits' },
      { path: '/permits/device/new' },
      { path: '/permits/device/:id' },
      { path: '/permits/excavation/new' },
      { path: '/permits/excavation/:id' },
      { path: '/admin/users' },
      { path: '/dashboard/super' },
    ],
    []
  );

  const { isLoading, user, error } = useAuth();
  const { currentPath, navigate, params } = useRouter(routes);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="loading-centered">
        <div className="spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-centered">
        <div className="alert alert--error" style={{ maxWidth: 400 }}>
          <span className="alert-body">
            <strong>حدث خطأ</strong>
            <br />
            {error.message}
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const matchedRoute = routes.find((route) => matchRoute(route.path, currentPath));

  const renderPage = () => {
    switch (matchedRoute?.path) {
      case '/':
      case '/dashboard':
        return <Dashboard onNavigate={navigate} />;
      case '/clients':
        return <ClientsPage onNavigate={navigate} />;
      case '/clients/:id':
        return <ClientProfilePage clientId={params.id || ''} onNavigate={navigate} />;
      case '/import':
        return <ImportPage />;
      case '/permits':
        return <PermitsPage onNavigate={navigate} />;
      case '/permits/device/new':
        return <DevicePermitFormPage onNavigate={navigate} />;
      case '/permits/device/:id':
        return <PermitDetailPage id={params.id} type="device" onNavigate={navigate} />;
      case '/permits/excavation/new':
        return <ExcavationPermitFormPage onNavigate={navigate} />;
      case '/permits/excavation/:id':
        return <PermitDetailPage id={params.id} type="excavation" onNavigate={navigate} />;
      case '/admin/users':
        return <UsersPage />;
      case '/dashboard/super':
        return <SuperDashboardPage onNavigate={navigate} />;
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <>
      {/* Mobile navigation — rendered above the app layout */}
      {mobileNavOpen && (
        <MobileNav
          currentPath={currentPath}
          onNavigate={navigate}
          onClose={() => setMobileNavOpen(false)}
        />
      )}

      <div className="app-layout">
        {/* Desktop sidebar */}
        <Sidebar currentPath={currentPath} onNavigate={navigate} />

        <main className="main-content">
          {/* Mobile header with hamburger */}
          <header className="page-header">
            <button
              className="nav-hamburger"
              onClick={() => setMobileNavOpen(true)}
              aria-label="فتح القائمة"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
            >
              <Menu size={22} />
            </button>
            {/* Spacer when hamburger is hidden — keeps layout consistent */}
            <div style={{ width: 44, flexShrink: 0 }} aria-hidden="true" />
          </header>

          {/* Page content */}
          {renderPage()}
        </main>
      </div>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}

export default App;
