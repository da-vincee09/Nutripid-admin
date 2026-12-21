import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

// Fetches the summary numbers for the dashboard (for example how many meals
// and ingredients exist). The response is passed through as the backend
// sends it, so the dashboard reads its fields directly.
export function useStats() {
  return useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api('/admin/stats'),
  })
}