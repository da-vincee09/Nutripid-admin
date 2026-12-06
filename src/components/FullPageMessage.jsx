export default function FullPageMessage({ title, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface p-6 text-center">
      <h1 className="text-xl font-semibold text-ink">{title}</h1>
      <div className="max-w-sm text-sm text-muted">{children}</div>
    </div>
  )
}