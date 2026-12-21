import { createContext, useContext } from 'react'

// Holds the signed-in user and the auth actions. The default is null so the
// hook below can tell when a component is rendered outside <AuthProvider>.
export const AuthContext = createContext(null)

// Hook for reading auth state from any component under <AuthProvider>.
export function useAuth() {
  const value = useContext(AuthContext)

  // Fails loudly with a clear message instead of letting a later line crash
  // on "cannot read properties of null".
  if (value === null) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }

  return value
}