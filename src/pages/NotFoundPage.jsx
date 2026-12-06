import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 text-muted">That page doesn&rsquo;t exist.</p>
      <Link to="/" className="mt-4 inline-block text-sm font-medium text-brand hover:underline">
        Back to dashboard
      </Link>
    </div>
  )
}