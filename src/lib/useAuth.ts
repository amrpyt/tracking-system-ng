import { clientDb } from './clientDb';

export type UserRole = 'employee' | 'manager';

export interface AuthState {
  user: { id: string; email?: string } | null;
  role: UserRole | null;
  isLoading: boolean;
  error: { message: string } | null;
}

/**
 * Hook that provides auth state including the user's role.
 * Wraps clientDb.useAuth() to extract role from $userAttributes.
 */
export function useAuth(): AuthState {
  const { isLoading, user, error } = clientDb.useAuth();

  // Extract role from user attributes set during signup via extraFields
  const role = (user?.$userAttributes?.role as UserRole | null) ?? null;

  return {
    user,
    role,
    isLoading,
    error,
  };
}
