import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

const KEY = ['recipe-suggestions']

export function useSuggestions(status) {
  return useQuery({
    queryKey: [...KEY, status ?? 'all'],
    queryFn: () =>
      api(`/admin/recipe-suggestions${status ? `?status=${status}` : ''}`),
  })
}

export function useUpdateSuggestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }) =>
      api(`/admin/recipe-suggestions/${id}`, { method: 'PUT', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

export function useDeleteSuggestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api(`/admin/recipe-suggestions/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}