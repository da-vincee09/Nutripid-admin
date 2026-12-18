import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/auth/auth-context'
import Icon from '@/components/Icon'

const nav = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/meals', label: 'Meals', icon: 'meals' },
  { to: '/ingredients', label: 'Ingredients', icon: 'ingredients' },
  { to: '/suggestions', label: 'Suggestions', icon: 'meals' },
]

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 border-l-2 px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border-brand bg-brand/10 text-brand'
      : 'border-transparent text-muted hover:bg-ink/5 hover:text-ink'
  }`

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

export default function Layout() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="min-h-screen bg-surface md:flex">
      {/* Mobile top bar */}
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

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={close} />
      )}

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

        <div className="mt-auto border-t border-muted/20">
          <NavLink to="/settings" onClick={close} className={linkClass}>
            <Icon name="settings" />
            Settings
          </NavLink>

          <div className="flex items-center gap-2 border-t border-muted/20 px-4 py-3">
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

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}