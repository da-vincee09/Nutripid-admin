// Tailwind classes for each look of the button. Add a new entry here to
// add a new variant.
const variants = {
  primary: 'bg-brand text-white hover:opacity-90',
  secondary: 'border border-brand text-brand hover:bg-brand/10',
  danger: 'bg-danger text-white hover:opacity-90',
  ghost: 'text-muted hover:bg-muted/10',
}

// Shared button for the admin website. Pick a look with the variant prop,
// and any other prop (onClick, disabled, children) goes straight to the
// <button>.
export default function Button({
  variant = 'primary',
  // Defaults to "button" so it doesn't submit a form by accident. Pass
  // type="submit" for a form's submit button.
  type = 'button',
  // Extra classes from the caller, added after the base ones.
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      // Shared shape and text, a dimmed look when disabled, then the variant
      // colors, then the caller's own classes.
      className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}