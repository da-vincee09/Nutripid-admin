const variants = {
  primary: 'bg-brand text-white hover:opacity-90',
  secondary: 'border border-brand text-brand hover:bg-brand/10',
  danger: 'bg-danger text-white hover:opacity-90',
  ghost: 'text-muted hover:bg-muted/10',
}

export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}