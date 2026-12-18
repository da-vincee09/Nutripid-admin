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


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAdmin />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="/suggestions" element={<SuggestionsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}