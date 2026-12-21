import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

// Cache key for recipe suggestions. Every list is stored under this prefix
// (plus the status), so one invalidation below refreshes all of them.
const KEY = ['recipe-suggestions']

// Fetches the suggestions users have sent in. Pass a status such as
// 'pending', 'approved' or 'rejected' to filter, or nothing for all.
export function useSuggestions(status) {
  return useQuery({
    // The status is in the key, so each filter is cached separately.
    // 'all' stands in for no filter, because undefined can't sit in a key
    // as a clear label.
    queryKey: [...KEY, status ?? 'all'],
    // The status goes in the query string only when one is given.
    queryFn: () =>
      api(`/admin/recipe-suggestions${status ? `?status=${status}` : ''}`),
  })
}

// Saves the admin's review of one suggestion (for example its status and
// note). Call with: mutate({ id, body }).
export function useUpdateSuggestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }) =>
      api(`/admin/recipe-suggestions/${id}`, { method: 'PUT', body }),
    // Prefix matching reloads every filtered list, so a suggestion that
    // changed status moves to the right tab.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

// Deletes one suggestion. Call with just the id: mutate(id).
export function useDeleteSuggestion() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api(`/admin/recipe-suggestions/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}