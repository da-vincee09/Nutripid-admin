// Centered message that fills the whole screen, used for dead-end states
// such as "No admin access" or "Could not reach the server". The title is
// the heading, and children is the body, which can include text and buttons.
export default function FullPageMessage({ title, children }) {
  return (
    // min-h-screen plus flex centering puts the message in the middle of the
    // viewport, on the page background color.
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6 text-center">
      <h1 className="text-xl font-semibold text-ink">{title}</h1>
      {/* Capped width keeps long messages readable instead of stretching
          across a wide screen. */}
      <div className="max-w-sm text-sm text-muted">{children}</div>
    </div>
  )
}