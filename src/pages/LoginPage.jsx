import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import Icon from '@/components/Icon'
import LoadingScreen from '@/components/LoadingScreen'

const inputClass =
  'mt-1 w-full rounded-lg border border-muted/40 bg-field px-3 py-2 text-ink outline-none focus:border-brand'

export default function LoginPage() {
  const { status, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from?.pathname ?? '/'

  // Already signed in: RequireAdmin decides what to show from here.
  if (status !== 'signedOut' && status !== 'loading') {
    return <Navigate to={redirectTo} replace />
  }

  if (status === 'loading' && !submitting) return <LoadingScreen />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    const { error: signInError } = await signIn(email.trim(), password)

    setSubmitting(false)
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
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className={`${inputClass} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-ink"
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} className="size-[18px]" />
            </button>
          </div>
        </label>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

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