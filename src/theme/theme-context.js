import { createContext, useContext } from 'react'

// Holds the current theme mode ('light', 'dark' or 'system') and the
// function to change it. The default is null so the hook below can tell
// when a component is rendered outside <ThemeProvider>.
export const ThemeContext = createContext(null)

// Hook for reading and changing the theme from any component under
// <ThemeProvider>. Returns { mode, setMode }, as used by SettingsPage.
export function useTheme() {
  const value = useContext(ThemeContext)

  // Fails loudly with a clear message instead of letting a later line crash
  // on "cannot read properties of null".
  if (value === null) {
    throw new Error('useTheme must be used inside <ThemeProvider>')
  }

  return value
}