import { useMemo } from 'react';
import { useAuth } from './lib/useAuth';
import { ErrorBoundary } from './lib/ErrorBoundary';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { ClientProfilePage } from './pages/ClientProfilePage';
import { ImportPage } from './pages/ImportPage';
import { PermitsPage } from './pages/PermitsPage';
import { PermitDetailPage } from './pages/PermitDetailPage';
import { DevicePermitFormPage } from './pages/DevicePermitFormPage';
import { ExcavationPermitFormPage } from './pages/ExcavationPermitFormPage';
import { UsersPage } from './pages/UsersPage';
import { Sidebar } from './components/layout/Sidebar';
import { matchRoute, type RouteDefinition, useRouter } from './lib/router';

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
    ],
    []
  );

  const { isLoading, user, error } = useAuth();
  const { currentPath, navigate, params } = useRouter(routes);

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

  if (!user) {
    return <LoginPage />;
  }

  const matchedRoute = routes.find((route) => matchRoute(route.path, currentPath));

  const renderPage = () => {
    switch (matchedRoute?.path) {
      case '/':
        return <Dashboard onNavigate={navigate} />;
      case '/dashboard':
        return <DashboardPage onNavigate={navigate} />;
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
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <div style={styles.appLayout}>
      <Sidebar currentPath={currentPath} onNavigate={navigate} />
      <main style={styles.mainContent}>
        {renderPage()}
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}

const styles: Record<string, React.CSSProperties> = {
  appLayout: {
    display: 'flex',
    minHeight: '100vh',
  },
  mainContent: {
    flex: 1,
    marginRight: 'var(--sidebar-width)',
    minHeight: '100vh',
    backgroundColor: 'var(--bg)',
    display: 'flex',
    flexDirection: 'column',
  },
  centered: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
  },
  loadingText: {
    fontSize: 'var(--text-base)',
    color: 'var(--text)',
  },
  errorText: {
    fontSize: 'var(--text-base)',
    color: 'var(--error)',
  },
};

export default App;
