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
        const { data: { session } } = await supabase.auth.getSession();

        if (ignoreResult) return;

        if (session?.user) {
          const userRole = await fetchRole(session.user.id);
          if (ignoreResult) return;

          setUser({ id: session.user.id, email: session.user.email });
          setRole(userRole);
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      } catch (err) {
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
          const userRole = await fetchRole(session.user.id);
          if (ignoreResult) return;

          setUser({ id: session.user.id, email: session.user.email });
          setRole(userRole);
          setIsLoading(false);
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
