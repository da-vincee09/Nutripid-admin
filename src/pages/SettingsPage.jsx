import { useAuth } from '@/auth/auth-context'
import Button from '@/components/Button'
import Icon from '@/components/Icon'
import { useTheme } from '@/theme/theme-context'

// The three theme choices shown as cards. value is what the theme context
// stores, and icon is a name from the Icon component.
const options = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'system' },
]

// Titled card used to group related settings. The description is optional,
// and the settings themselves are passed in as children.
function Section({ title, description, children }) {
  return (
    <section className="rounded-xl border border-muted/20 bg-card p-6">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

// Admin settings page: choose the theme, and see or sign out of the current
// account. It assumes it sits inside RequireAdmin, so user is never null.
export default function SettingsPage() {
  // mode is 'light', 'dark' or 'system'. System follows the device setting.
  const { mode, setMode } = useTheme()
  const { user, signOut } = useAuth()

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>

      {/* items-start keeps each card its own height instead of stretching
          the shorter one to match its neighbor. */}
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        <Section
          title="Appearance"
          description="Choose how the admin looks. System follows your device."
        >
          {/* Buttons with the radio role, so screen readers treat them as
              one group where exactly one option is selected. */}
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
                  // The selected card is highlighted in the brand color.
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
            {/* min-w-0 lets a long email be cut off with an ellipsis
                instead of pushing the button out of the card. */}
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