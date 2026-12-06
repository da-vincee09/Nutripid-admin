import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

const INGREDIENTS_KEY = ['ingredients']

export function useIngredients() {
  return useQuery({
    queryKey: INGREDIENTS_KEY,
    queryFn: () => api('/admin/ingredients'),
  })
}

export function useAllergenCategories() {
  return useQuery({
    queryKey: ['allergen-categories'],
    queryFn: () => api('/admin/ingredients/allergen-categories'),
  })
}

function useIngredientMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INGREDIENTS_KEY })
      queryClient.invalidateQueries({ queryKey: ['allergen-categories'] })
      // So the meal form's ingredient autocomplete sees the change.
      queryClient.invalidateQueries({ queryKey: ['ingredient-suggestions'] })
    },
  })
}

export const useCreateIngredient = () =>
  useIngredientMutation((body) => api('/admin/ingredients', { method: 'POST', body }))

export const useUpdateIngredient = () =>
  useIngredientMutation(({ id, body }) =>
    api(`/admin/ingredients/${id}`, { method: 'PUT', body }),
  )

export const useDeleteIngredient = () =>
  useIngredientMutation((id) => api(`/admin/ingredients/${id}`, { method: 'DELETE' }))