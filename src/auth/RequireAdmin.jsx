import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import FullPageMessage from '@/components/FullPageMessage'
import LoadingScreen from '@/components/LoadingScreen'

// Shared style for the buttons on the message screens below.
const buttonClass =
  'mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90'

// Route guard for the admin pages. Used as a layout route, so any route
// nested inside it only renders for a signed-in admin. Everyone else sees
// a redirect or a message, based on the status from AuthProvider.
export default function RequireAdmin() {
  const { status, error, retry, signOut } = useAuth()
  const location = useLocation()

  // Still checking the session or the admin check. Showing a loader here
  // stops the login page or an error from flashing for a moment.
  if (status === 'loading') return <LoadingScreen />

  if (status === 'signedOut') {
    // replace keeps the guarded page out of the history, so Back doesn't
    // bounce the user into a redirect loop. The current location is passed
    // along so the login page can send them back here after signing in.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // Signed in, but the backend answered 403. Signing out and in again
  // matters because the admin check result is cached per session.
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

  // The admin check failed for another reason, such as the server being
  // down. The user can retry, or sign out to use a different account.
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

  // status === 'admin': render the nested route.
  return <Outlet />
}