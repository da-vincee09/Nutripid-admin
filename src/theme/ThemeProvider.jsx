import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from '@/theme/theme-context'

const STORAGE_KEY = 'nutripid-theme'
const QUERY = '(prefers-color-scheme: dark)'

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system'
  } catch {
    return 'system'
  }
}

export default function ThemeProvider({ children }) {
  const [mode, setMode] = useState(readStored)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches)

  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const onChange = (event) => setSystemDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const resolved = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }, [resolved])

  const value = useMemo(
    () => ({
      mode,
      resolved,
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