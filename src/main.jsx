import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
// Poppins font files for the weights the design uses. Importing them here
// bundles the fonts with the app, so no request to an external font site.
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import './index.css'
import App from './App.jsx'
import AuthProvider from '@/auth/AuthProvider'
import ThemeProvider from '@/theme/ThemeProvider'

// One shared client that holds the cache for every query in the app.
// These defaults apply to all useQuery calls, and a hook can override them
// (for example useUnits sets its own staleTime).
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A failed request is tried once more before showing an error.
      retry: 1,
      // Data counts as fresh for 30 seconds, so moving between pages
      // doesn't refetch every time.
      staleTime: 30_000,
      // Doesn't refetch when the tab regains focus. This is why the
      // dashboard counts only update after a mutation or a stale refetch.
      refetchOnWindowFocus: false,
    },
  },
})

// Entry point: mounts the app into the #root element of index.html. The
// providers wrap the app from the outside in, and the order matters:
//   BrowserRouter      routing, needed by everything below it
//   ThemeProvider      theme, which has no dependencies, so it can be early
//   QueryClientProvider data cache, which AuthProvider needs for its admin check
//   AuthProvider       session and admin status, which App's guards read
createRoot(document.getElementById('root')).render(
  // StrictMode runs effects and renders twice in development to catch bugs.
  // It has no effect in the production build.
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <App />
          </AuthProvider>
          {/* Debug panel for inspecting the cache. Closed by default, and
              left out of production builds automatically. */}
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)