import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from '@/theme/theme-context'

// localStorage key where the chosen mode is remembered between visits.
const STORAGE_KEY = 'nutripid-theme'
// Media query that is true when the device is set to dark mode.
const QUERY = '(prefers-color-scheme: dark)'

// Reads the saved mode on startup. Anything unexpected (nothing saved, an
// old or edited value, or storage being blocked) falls back to 'system'.
function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
  } catch {
    return 'system'
  }
}

// Provides the theme to the admin website: the chosen mode, the light or
// dark it resolves to, and a setter. Wrap the app in this so useTheme()
// works in every component below it.
export default function ThemeProvider({ children }) {
  // What the admin picked: 'light', 'dark' or 'system'. Passing the function
  // itself (not its result) makes React read storage only once.
  const [mode, setMode] = useState(readStored)
  // Whether the device is currently in dark mode. Only matters when the mode
  // is 'system'.
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches)

  // Keeps systemDark in sync if the device switches between light and dark
  // while the page is open (for example an automatic sunset schedule).
  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const onChange = (event) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    // Stops listening when the provider unmounts.
    return () => query.removeEventListener('change', onChange)
  }, [])

  // The actual look to apply, always 'light' or 'dark'. 'system' is turned
  // into one of those using the device setting.
  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  // Adds or removes the "dark" class on <html>. The Tailwind dark styles
  // switch on that class.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }, [resolved])

  // useMemo keeps the same object between renders unless the mode changes,
  // so components using useTheme() don't re-render needlessly.
  const value = useMemo(
    () => ({
      mode,
      resolved,
      // Updates the state and also saves the choice for the next visit.
      setMode: (next) => {
        setMode(next)
        try {
          localStorage.setItem(STORAGE_KEY, next)
        } catch {
          // Storage can be blocked; the choice just won't persist.
        }
      },
    }),
    [mode, resolved],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}