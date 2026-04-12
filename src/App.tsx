import { InstantProvider, useAuth } from '@instantdb/react';
import { clientDb } from './lib/clientDb';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { ClientsPage } from './pages/ClientsPage';
import { ClientProfilePage } from './pages/ClientProfilePage';
import { ImportPage } from './pages/ImportPage';
import { PermitsPage } from './pages/PermitsPage';
import { PermitViewPage } from './pages/PermitViewPage';
import { DevicePermitFormPage } from './pages/DevicePermitFormPage';
import { ExcavationPermitFormPage } from './pages/ExcavationPermitFormPage';
import { useRouter } from './lib/router';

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

  if (!user) {
    return <LoginPage />;
  }

  // Define routes
  const routes = [
    { path: '/', component: Dashboard },
    { path: '/clients', component: ClientsPage },
    { path: '/clients/:id', component: ClientProfilePage },
    { path: '/dashboard', component: Dashboard },
    { path: '/import', component: ImportPage },
    { path: '/permits', component: PermitsPage },
    { path: '/permits/device/new', component: DevicePermitFormPage },
    { path: '/permits/device/:id', component: PermitViewPage },
    { path: '/permits/device/:id/edit', component: DevicePermitFormPage },
    { path: '/permits/excavation/new', component: ExcavationPermitFormPage },
    { path: '/permits/excavation/:id', component: PermitViewPage },
    { path: '/permits/excavation/:id/edit', component: ExcavationPermitFormPage },
  ];

  const { currentPath, navigate } = useRouter(routes);

  // Find matching route
  const matchedRoute = routes.find((route) => {
    const pattern = route.path.replace(/:/g, '([^/]+)');
    const regex = new RegExp(`^${pattern}$`);
    return regex.test(currentPath);
  });

  if (matchedRoute) {
    const RouteComponent = matchedRoute.component;
    if (matchedRoute.path === '/clients/:id') {
      const pattern = matchedRoute.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);
      const clientId = match ? match[1] : '';
      return <RouteComponent clientId={clientId} onNavigate={navigate} />;
    }
    if (matchedRoute.path === '/permits/device/:id') {
      const pattern = matchedRoute.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);
      const id = match ? match[1] : '';
      return <RouteComponent id={id} type="device" onNavigate={navigate} />;
    }
    if (matchedRoute.path === '/permits/device/:id/edit') {
      const pattern = matchedRoute.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);
      const id = match ? match[1] : '';
      return <RouteComponent id={id} onNavigate={navigate} />;
    }
    if (matchedRoute.path === '/permits/excavation/:id') {
      const pattern = matchedRoute.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);
      const id = match ? match[1] : '';
      return <RouteComponent id={id} type="excavation" onNavigate={navigate} />;
    }
    if (matchedRoute.path === '/permits/excavation/:id/edit') {
      const pattern = matchedRoute.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);
      const id = match ? match[1] : '';
      return <RouteComponent id={id} onNavigate={navigate} />;
    }
    return <RouteComponent onNavigate={navigate} />;
  }

  // Default to dashboard
  return <Dashboard />;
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
