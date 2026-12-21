import { Route, Routes } from 'react-router-dom'
import RequireAdmin from '@/auth/RequireAdmin'
import Layout from '@/components/Layout'
import MealsPage from '@/features/meals/MealsPage'
import DashboardPage from '@/pages/DashboardPage'
import LoginPage from '@/pages/LoginPage'
import IngredientsPage from '@/features/ingredients/IngredientsPage'
import SettingsPage from '@/pages/SettingsPage'
import SuggestionsPage from '@/features/suggestions/SuggestionsPage'
import NotFoundPage from '@/pages/NotFoundPage'


// All the routes of the admin website. Routes are nested in two layers:
// RequireAdmin (the access guard) wraps Layout (the sidebar shell), which
// wraps each page. Each guard or layout renders its child route through
// <Outlet />.
export default function App() {
  return (
    <Routes>
      {/* Public: the only page that doesn't need an admin. */}
      <Route path="/login" element={<LoginPage />} />

      {/* Everything below needs a signed-in admin. A route without a path
          is a layout route: it adds behavior without adding to the URL. */}
      <Route element={<RequireAdmin />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="/suggestions" element={<SuggestionsPage />} />
          {/* Catch-all for unknown URLs. It sits inside the layout, so the
              sidebar stays visible. Signed-out visitors are redirected to
              login first, so they never see this page. */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}