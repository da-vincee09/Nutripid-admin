import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import Icon from '@/components/Icon'

// Sidebar links shown under "Manage". Add an entry here to add a page link.
// end: true makes the link active only on the exact path, otherwise "/"
// would stay highlighted on every page.
const nav = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/meals', label: 'Meals', icon: 'meals' },
  { to: '/ingredients', label: 'Ingredients', icon: 'ingredients' },
  { to: '/suggestions', label: 'Suggestions', icon: 'suggestions' },
]

// NavLink passes isActive, so the current page gets the highlighted style.
// The transparent border on inactive links keeps all links the same size.
const linkClass = ({ isActive }) =>
  `flex items-center gap-3 border-l-2 px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border-brand bg-brand/10 text-brand'
      : 'border-transparent text-muted hover:bg-ink/5 hover:text-ink'
  }`

// Logo square and app name. Used in both the mobile top bar and the sidebar.
function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-7 items-center justify-center rounded-md bg-brand text-sm font-semibold text-white">
        N
      </div>
      <span className="text-[15px] font-semibold text-ink">Nutripid</span>
      <span className="text-xs text-muted">Admin</span>
    </div>
  )
}

// Shell shared by every admin page: a sidebar on desktop, and a top bar
// with a slide-in sidebar on mobile. The current page is rendered in
// <Outlet />. Assumes it sits inside RequireAdmin, so user is never null.
export default function Layout() {
  const { user, signOut } = useAuth()
  // Whether the mobile sidebar is open. Has no effect on desktop.
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="min-h-screen bg-surface md:flex">
      {/* Mobile top bar: hidden from the md breakpoint up, where the
          sidebar is always visible. */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-muted/20 bg-card px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="text-ink"
        >
          <Icon name="menu" className="size-5" />
        </button>
        <Brand />
      </header>

      {/* Dark backdrop behind the open mobile sidebar. Tapping it closes
          the sidebar. */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={close} />
      )}

      {/* On mobile the sidebar slides in and out over the page. From md up
          it is sticky and always shown, so the open state is ignored. */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-muted/20 bg-card transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Brand />
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="text-muted hover:text-ink md:hidden"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <p className="px-5 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted">
          Manage
        </p>
        <nav className="flex flex-col">
          {nav.map((item) => (
            // Closes the mobile sidebar after a link is tapped.
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={close}
              className={linkClass}
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* mt-auto pushes this block to the bottom of the sidebar:
            settings link, then who is signed in and the sign out button. */}
        <div className="mt-auto border-t border-muted/20">
          <NavLink to="/settings" onClick={close} className={linkClass}>
            <Icon name="settings" />
            Settings
          </NavLink>

          <div className="flex items-center gap-2 border-t border-muted/20 px-4 py-3">
            {/* min-w-0 lets a long email be cut off with an ellipsis
                instead of stretching the sidebar. */}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-muted">Signed in as</p>
              <p className="truncate text-sm text-ink">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-2 text-muted hover:bg-ink/5 hover:text-ink"
            >
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </aside>

      {/* The page content. min-w-0 stops wide tables from pushing the
          layout wider than the screen. */}
      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}