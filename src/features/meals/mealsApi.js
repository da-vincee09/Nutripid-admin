import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

const MEALS_KEY = ['meals']

export function useMeals() {
  return useQuery({
    queryKey: MEALS_KEY,
    queryFn: async () => (await api('/meals')).meals,
  })
}

export function useUnits() {
  return useQuery({
    queryKey: ['units'],
    queryFn: () => api('/meals/units'),
    staleTime: 5 * 60_000,
  })
}

export function useIngredientSuggestions(search) {
  const term = search.trim()
  return useQuery({
    queryKey: ['ingredient-suggestions', term],
    queryFn: () =>
      api(`/meals/ingredients/suggestions?search=${encodeURIComponent(term)}`),
    enabled: term.length > 0,
    staleTime: 60_000,
  })
}

function useMealMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MEALS_KEY }),
  })
}

export const useCreateMeal = () =>
  useMealMutation((body) => api('/admin/meals', { method: 'POST', body }))

export const useUpdateMeal = () =>
  useMealMutation(({ id, body }) =>
    api(`/admin/meals/${id}`, { method: 'PUT', body }),
  )

export const useDeleteMeal = () =>
  useMealMutation((id) => api(`/admin/meals/${id}`, { method: 'DELETE' }))

export function useUploadMealImage() {
  return useMutation({
    mutationFn: (file) => {
      const body = new FormData()
      body.append('file', file)
      return api('/admin/meals/image', { method: 'POST', body })
    },
  })
}