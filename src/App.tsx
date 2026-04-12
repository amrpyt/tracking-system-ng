import { InstantProvider, useAuth } from '@instantdb/react';
import { clientDb } from './lib/clientDb';

// Auth-aware component that routes based on auth state
function AuthRouter() {
  const { isLoading, user, error } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Error: {error.message}</p>
      </div>
    );
  }

  if (user) {
    return <Dashboard user={user} />;
  }

  return <Login />;
}

function Login() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div>
        <h1>Engineering Office Tracker</h1>
        <p>Login page - implementation in Phase 02</p>
      </div>
    </div>
  );
}

function Dashboard({ user }: { user: { id: string; email?: string } }) {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Dashboard</h1>
      <p>Welcome! Logged in as: {user.email || user.id}</p>
      <p>Dashboard implementation in Phase 02</p>
    </div>
  );
}

function App() {
  return (
    <InstantProvider db={clientDb}>
      <AuthRouter />
    </InstantProvider>
  );
}

export default App;
