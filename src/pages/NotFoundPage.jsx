import { Link } from 'react-router-dom'

// Shown for any URL that doesn't match a route. It is meant to render
// inside Layout (and behind RequireAdmin), so the sidebar stays visible and
// the link below takes the admin back to the dashboard.
export default function NotFoundPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      {/* &rsquo; is a curly apostrophe, written as an entity so JSX doesn't
          complain about a raw quote character. */}
      <p className="mt-2 text-muted">That page doesn&rsquo;t exist.</p>
      {/* Link navigates without a full page reload, unlike a plain <a>. */}
      <Link to="/" className="mt-4 inline-block text-sm font-medium text-brand hover:underline">
        Back to dashboard
      </Link>
    </div>
  )
}