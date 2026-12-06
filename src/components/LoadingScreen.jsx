import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6 text-center">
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