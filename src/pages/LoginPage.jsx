import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import Icon from '@/components/Icon'
import LoadingScreen from '@/components/LoadingScreen'

// Same look as the shared inputClass, with a top margin for use inside a
// label. Defined here instead of imported from '@/lib/styles'.
const inputClass =
  'mt-1 w-full rounded-lg border border-muted/40 bg-field px-3 py-2 text-ink outline-none focus:border-brand'

// Sign in page for the admin website. It only collects the credentials and
// calls signIn from AuthProvider. What happens next (redirect, "No admin
// access" screen) is decided by the auth status, not by this page.
export default function LoginPage() {
  const { status, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // Toggles the password between hidden and visible.
  const [showPassword, setShowPassword] = useState(false)
  // Message from a failed sign in, such as wrong password.
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // RequireAdmin passes the page the user was trying to open in
  // location.state.from. After signing in they are sent back there, or to
  // the dashboard if they came to /login directly.
  const redirectTo = location.state?.from?.pathname ?? '/'

  // Already signed in: RequireAdmin decides what to show from here.
  if (status !== 'signedOut' && status !== 'loading') {
    return <Navigate to={redirectTo} replace />
  }

  // Shown while the session is being checked. Skipped while submitting, so
  // the form (and its button text) doesn't disappear during sign in.
  if (status === 'loading' && !submitting) return <LoadingScreen />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    // The email is trimmed so a stray space doesn't cause a failed login.
    // The password is sent exactly as typed.
    const { error: signInError } = await signIn(email.trim(), password)

    setSubmitting(false)
    // On success there is nothing to do here. The status changes, and the
    // redirect check above takes over on the next render.
    if (signInError) setError(signInError.message)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-muted/20 bg-card p-8"
      >
        <h1 className="text-2xl font-semibold text-brand">Nutripid Admin</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage meals and ingredients.</p>

        <label className="mt-6 block text-sm font-medium text-ink">
          Email
          {/* autoComplete lets password managers fill the fields in. */}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className={inputClass}
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-ink">
          Password
          {/* relative lets the show/hide button sit inside the input's
              right edge. pr-10 keeps typed text from going under it. */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={`${inputClass} pr-10`}
            />
            {/* type="button" stops it from submitting the form. */}
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-ink"
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} className="size-4.5" />
            </button>
          </div>
        </label>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        {/* Disabled while signing in, so it can't be submitted twice. */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}