import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

// Cache key for the meal list. Kept in one place so the query and the
// invalidation below always refer to the same entry.
const MEALS_KEY = ['meals']

// Fetches every meal for the meals table. The backend wraps the list in a
// { meals: [...] } object, so it is unwrapped here and components get a
// plain array.
export function useMeals() {
  return useQuery({
    queryKey: MEALS_KEY,
    queryFn: async () => (await api('/meals')).meals,
  })
}

// Fetches the unit names (g, kg, pcs, ...) for the unit dropdowns. The list
// rarely changes, so it is reused for 5 minutes before asking again.
export function useUnits() {
  return useQuery({
    queryKey: ['units'],
    queryFn: () => api('/meals/units'),
    staleTime: 5 * 60_000,
  })
}

// Fetches ingredient name suggestions that match what the admin is typing.
export function useIngredientSuggestions(search) {
  // Trimmed so "egg" and "egg " share one cache entry and one request.
  const term = search.trim()
  return useQuery({
    // The term is in the key, so each search text is cached separately.
    queryKey: ['ingredient-suggestions', term],
    // encodeURIComponent keeps spaces and symbols from breaking the URL.
    queryFn: () =>
      api(`/meals/ingredients/suggestions?search=${encodeURIComponent(term)}`),
    // Doesn't ask the server when the box is empty.
    enabled: term.length > 0,
    staleTime: 60_000,
  })
}

// Shared setup for create, update and delete. A successful change marks the
// cached meal list as stale, so the table reloads and shows the change.
function useMealMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MEALS_KEY }),
  })
}

// Call with the form's payload: mutate(body).
export const useCreateMeal = () =>
  useMealMutation((body) => api('/admin/meals', { method: 'POST', body }))

// Call with the id and the payload: mutate({ id, body }).
export const useUpdateMeal = () =>
  useMealMutation(({ id, body }) =>
    api(`/admin/meals/${id}`, { method: 'PUT', body }),
  )

// Call with just the id: mutate(id).
export const useDeleteMeal = () =>
  useMealMutation((id) => api(`/admin/meals/${id}`, { method: 'DELETE' }))

// Uploads one image file and resolves with { url }. It doesn't invalidate
// the meal list, because nothing is saved to a meal until the form is
// submitted with that URL.
export function useUploadMealImage() {
  return useMutation({
    mutationFn: (file) => {
      // Sent as multipart form data, with the file under the "file" field.
      const body = new FormData()
      body.append('file', file)
      return api('/admin/meals/image', { method: 'POST', body })
    },
  })
}