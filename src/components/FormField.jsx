// Wrapper for one form input: a label above it, with an error or hint
// message below. The input itself is passed in as children, so this works
// with any input, select or textarea.
export default function FormField({ label, error, hint, children }) {
  return (
    // Using <label> as the wrapper links the text to the input inside it,
    // so clicking the label focuses the input.
    <label className="block text-sm font-medium text-ink">
      {label}
      <div className="mt-1">{children}</div>
      {/* An error replaces the hint instead of showing both, so only one
          message is under the field at a time. */}
      {error ? (
        <span className="mt-1 block text-xs font-normal text-danger">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
      )}
    </label>
  )
}