import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import FullPageMessage from '@/components/FullPageMessage'
import LoadingScreen from '@/components/LoadingScreen'

const buttonClass =
  'mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90'

export default function RequireAdmin() {
  const { status, error, retry, signOut } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingScreen />

  if (status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (status === 'notAdmin') {
    return (
      <FullPageMessage title="No admin access">
        <p>This account is not an admin. If you were just made one, sign out and sign in again.</p>
        <button onClick={signOut} className={buttonClass}>
          Sign out
        </button>
      </FullPageMessage>
    )
  }

  if (status === 'error') {
    return (
      <FullPageMessage title="Could not reach the server">
        <p>{error?.message ?? 'Unknown error'}</p>
        <div className="flex justify-center gap-2">
          <button onClick={retry} className={buttonClass}>
            Try again
          </button>
          <button onClick={signOut} className={buttonClass}>
            Sign out
          </button>
        </div>
      </FullPageMessage>
    )
  }

  return <Outlet />
}