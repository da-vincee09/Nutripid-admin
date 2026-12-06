import { useAuth } from '@/auth/auth-context'
import Button from '@/components/Button'
import Icon from '@/components/Icon'
import { useTheme } from '@/theme/theme-context'

const options = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'system' },
]

function Section({ title, description, children }) {
  return (
    <section className="rounded-xl border border-muted/20 bg-card p-6">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function SettingsPage() {
  const { mode, setMode } = useTheme()
  const { user, signOut } = useAuth()

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        <Section
          title="Appearance"
          description="Choose how the admin looks. System follows your device."
        >
          <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-3">
            {options.map((option) => {
              const selected = mode === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMode(option.value)}
                  className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-brand bg-brand/10 text-brand'
                      : 'border-muted/30 text-muted hover:border-muted/60 hover:text-ink'
                  }`}
                >
                  <Icon name={option.icon} className="size-5" />
                  {option.label}
                </button>
              )
            })}
          </div>
        </Section>

        <Section title="Account">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted">Signed in as</p>
              <p className="truncate text-sm text-ink">{user.email}</p>
            </div>
            <Button variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </Section>
      </div>
    </div>
  )
}