import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import type { UserRole } from './types';

export interface AuthUser {
  id: string;
  email?: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  role: UserRole | null;
  isLoading: boolean;
  error: { message: string } | null;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<{ message: string } | null>(null);

  const fetchRole = async (userId: string): Promise<UserRole | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching role:', error);
      return null;
    }
    return data?.role as UserRole | null;
  };

  useEffect(() => {
    let ignoreResult = false;

    const initializeAuth = async () => {
      try {
        // Bypass supabase.auth.getSession() which hangs in v2.103 due to CORS/POST issue
        // Parse the localStorage token directly and decode JWT
        const stored = localStorage.getItem('sb-qbjcjkxxcpiuujfvtohg-auth-token');
        let sessionUser: { id: string; email?: string | null } | null = null;

        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.access_token) {
              const payload = parsed.access_token.split('.')[1];
              const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
              sessionUser = { id: decoded.sub, email: decoded.email };
            }
          } catch (e) {
            console.error('[useAuth] failed to parse token:', e);
          }
        }

        if (ignoreResult) return;

        if (sessionUser) {
          setUser(sessionUser);
          setIsLoading(false);
          // Fetch role async without blocking UI
          fetchRole(sessionUser.id).then((userRole) => {
            if (!ignoreResult) setRole(userRole);
          });
        } else {
          setIsLoading(false);
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (_err) {
        if (ignoreResult) return;
        setError({ message: 'Failed to initialize auth' });
        setIsLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (ignoreResult) return;

        if (event === 'SIGNED_IN' && session?.user) {
          setUser({ id: session.user.id, email: session.user.email });
          setIsLoading(false);
          fetchRole(session.user.id).then((userRole) => {
            if (!ignoreResult) setRole(userRole);
          });
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setRole(null);
          setIsLoading(false);
        }
      }
    );

    return () => {
      ignoreResult = true;
      subscription.unsubscribe();
    };
  }, []);

  return { user, role, isLoading, error };
}
