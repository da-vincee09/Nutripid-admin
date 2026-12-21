import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { AuthContext } from '@/auth/auth-context'

// Provides auth state to the admin website: who is signed in, whether they
// are an admin, and the sign in and sign out actions. Wrap the app in this
// so useAuth() works in every component below it.
export default function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  // The Supabase session, or null when nobody is signed in.
  const [session, setSession] = useState(null)
  // True until the first session lookup finishes, so the app doesn't flash
  // the login page for someone who is already signed in.
  const [sessionLoading, setSessionLoading] = useState(true)

  useEffect(() => {
    // Reads any saved session once on startup.
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoading(false)
    })

    // Keeps the session in sync afterwards (sign in, sign out, token
    // refresh), including changes made in another tab.
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession)
      },
    )

    // Stops listening when the provider unmounts.
    return () => listener.subscription.unsubscribe()
  }, [])

  // Being signed in is not enough. The backend decides whether this user is
  // an admin, so it is asked once per user.
  const adminCheck = useQuery({
    // The user id is in the key, so a different user never reuses the
    // previous user's result.
    queryKey: ['admin-me', session?.user?.id],
    queryFn: () => api('/admin/me'),
    // Only asks once there is a session to send.
    enabled: Boolean(session),
    // A 401 or 403 is a real answer, not a glitch, so it isn't retried.
    retry: false,
    // The answer is reused for 5 minutes before asking again.
    staleTime: 5 * 60_000,
  })

  // An expired or invalid token (401) means the session is no longer valid,
  // so sign out. onAuthStateChange then clears the session and
  // RequireAdmin redirects to /login.
  const unauthorized = adminCheck.error?.status === 401
  useEffect(() => {
    if (unauthorized) {
      // Cached data is cleared too, so nothing from the old session remains.
      supabase.auth.signOut().finally(() => queryClient.clear())
    }
  }, [unauthorized, queryClient])

  // One value that summarizes everything the rest of the app needs to know.
  // Components check this instead of juggling session and query states.
  // loading | signedOut | admin | notAdmin | error
  let status
  if (sessionLoading) status = 'loading'
  else if (!session) status = 'signedOut'
  else if (unauthorized) status = 'loading' // signing out, avoid flashing the error screen
  else if (adminCheck.isPending) status = 'loading'
  else if (adminCheck.isSuccess) status = 'admin'
  // 403 means signed in but not an admin, which differs from a failed request.
  else if (adminCheck.error?.status === 403) status = 'notAdmin'
  else status = 'error'

  // What useAuth() returns to components.
  const value = {
    status,
    user: session?.user ?? null,
    error: adminCheck.error,
    // For the "try again" button on the error screen.
    retry: () => adminCheck.refetch(),
    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),
    signOut: async () => {
      await supabase.auth.signOut()
      // Clears cached queries so the next user can't see this user's data.
      queryClient.clear()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}