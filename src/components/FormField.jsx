export default function FormField({ label, error, hint, children }) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <div className="mt-1">{children}</div>
      {error ? (
        <span className="mt-1 block text-xs font-normal text-danger">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
      )}
    </label>
  )
}