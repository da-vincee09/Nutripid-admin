import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { AuthContext } from '@/auth/auth-context'

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setSessionLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession)
      },
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  const adminCheck = useQuery({
    queryKey: ['admin-me', session?.user?.id],
    queryFn: () => api('/admin/me'),
    enabled: Boolean(session),
    retry: false,
    staleTime: 5 * 60_000,
  })

  // An expired or invalid token (401) means the session is no longer valid,
  // so sign out. onAuthStateChange then clears the session and
  // RequireAdmin redirects to /login.
  const unauthorized = adminCheck.error?.status === 401
  useEffect(() => {
    if (unauthorized) {
      supabase.auth.signOut().finally(() => queryClient.clear())
    }
  }, [unauthorized, queryClient])

  // loading | signedOut | admin | notAdmin | error
  let status
  if (sessionLoading) status = 'loading'
  else if (!session) status = 'signedOut'
  else if (unauthorized) status = 'loading' // signing out, avoid flashing the error screen
  else if (adminCheck.isPending) status = 'loading'
  else if (adminCheck.isSuccess) status = 'admin'
  else if (adminCheck.error?.status === 403) status = 'notAdmin'
  else status = 'error'

  const value = {
    status,
    user: session?.user ?? null,
    error: adminCheck.error,
    retry: () => adminCheck.refetch(),
    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),
    signOut: async () => {
      await supabase.auth.signOut()
      queryClient.clear()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}