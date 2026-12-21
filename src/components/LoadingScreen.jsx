import { useEffect, useState } from 'react'

// Full-screen spinner shown while the session and the admin check are being
// resolved (the "loading" status in RequireAdmin).
export default function LoadingScreen() {
  // Becomes true if loading takes longer than a few seconds.
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    // After 4 seconds, show an extra explanation. A free-tier backend can go
    // to sleep, and the first request then takes much longer than usual.
    const timer = setTimeout(() => setSlow(true), 4000)
    // Cancels the timer if loading finishes first, so nothing updates after
    // the component is gone.
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6 text-center">
      {/* Spinner: a circle with one transparent side, rotated continuously. */}
      <div className="size-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      <p className="text-ink">Connecting to the server...</p>
      {slow && (
        <p className="max-w-sm text-sm text-muted">
          The server may have been asleep. The first request can take up to a
          minute, so hang tight.
        </p>
      )}
    </div>
  )
}