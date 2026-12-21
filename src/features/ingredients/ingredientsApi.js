import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

// Cache key for the ingredient list. Kept in one place so the queries and
// the invalidation below always refer to the same entry.
const INGREDIENTS_KEY = ['ingredients']

// Fetches every ingredient for the ingredients table.
export function useIngredients() {
  return useQuery({
    queryKey: INGREDIENTS_KEY,
    queryFn: () => api('/admin/ingredients'),
  })
}

// Fetches the allergen categories that already exist, for the checkbox list
// in IngredientForm.
export function useAllergenCategories() {
  return useQuery({
    queryKey: ['allergen-categories'],
    queryFn: () => api('/admin/ingredients/allergen-categories'),
  })
}

// Shared setup for create, update and delete. Whatever the request is, a
// successful change marks the related cached data as stale, so every screen
// showing it reloads and the admin never sees an outdated list.
function useIngredientMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INGREDIENTS_KEY })
      // A save can add or remove a category, so that list is reloaded too.
      queryClient.invalidateQueries({ queryKey: ['allergen-categories'] })
      // So the meal form's ingredient autocomplete sees the change.
      queryClient.invalidateQueries({ queryKey: ['ingredient-suggestions'] })
    },
  })
}

// Call with the form's payload: mutate({ name, food_group, prices, ... }).
export const useCreateIngredient = () =>
  useIngredientMutation((body) => api('/admin/ingredients', { method: 'POST', body }))

// Call with the id and the payload: mutate({ id, body }). PUT sends the
// whole ingredient, not just the changed fields.
export const useUpdateIngredient = () =>
  useIngredientMutation(({ id, body }) =>
    api(`/admin/ingredients/${id}`, { method: 'PUT', body }),
  )

// Call with just the id: mutate(id).
export const useDeleteIngredient = () =>
  useIngredientMutation((id) => api(`/admin/ingredients/${id}`, { method: 'DELETE' }))