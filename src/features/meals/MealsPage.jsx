import { useMemo, useState } from 'react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import DataTable from '@/components/DataTable'
import Modal from '@/components/Modal'
import MealForm from '@/features/meals/MealForm'
import {
  useCreateMeal,
  useDeleteMeal,
  useMeals,
  useUpdateMeal,
} from '@/features/meals/mealsApi'
import { capitalize, formatPeso } from '@/lib/format'
import { inputClass } from '@/lib/styles'

export default function MealsPage() {
  const { data: meals = [], isPending, error, refetch } = useMeals()
  const createMeal = useCreateMeal()
  const updateMeal = useUpdateMeal()
  const deleteMeal = useDeleteMeal()

  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ open: false, meal: null })
  const [mealToDelete, setMealToDelete] = useState(null)

  const saveMutation = form.meal ? updateMeal : createMeal

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return meals
      .filter((m) => m.name.toLowerCase().includes(term))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [meals, search])

  function openForm(meal = null) {
    createMeal.reset()
    updateMeal.reset()
    setForm({ open: true, meal })
  }

  function closeForm() {
    setForm({ open: false, meal: null })
  }

  async function handleSubmit(body) {
    try {
      if (form.meal) await updateMeal.mutateAsync({ id: form.meal.id, body })
      else await createMeal.mutateAsync(body)
      closeForm()
    } catch {
      // The error is shown inside the form via saveMutation.error.
    }
  }

  function openDelete(meal) {
    deleteMeal.reset()
    setMealToDelete(meal)
  }

  async function confirmDelete() {
    try {
      await deleteMeal.mutateAsync(mealToDelete.id)
      setMealToDelete(null)
    } catch {
      // The error is shown inside the dialog via deleteMeal.error.
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Meal',
      render: (meal) => (
        <div className="flex items-center gap-3">
          {meal.image_url ? (
            <img
              src={meal.image_url}
              alt=""
              className="h-10 w-10 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="h-10 w-10 shrink-0 rounded-lg bg-muted/20" />
          )}
          <span className="font-medium">{meal.name}</span>
        </div>
      ),
    },
    { key: 'cost', header: 'Cost', render: (m) => formatPeso(m.estimated_cost) },
    { key: 'time', header: 'Time', render: (m) => `${m.cooking_time} min` },
    { key: 'difficulty', header: 'Difficulty', render: (m) => capitalize(m.difficulty) },
    { key: 'calories', header: 'Calories', render: (m) => m.calories ?? '—' },
    { key: 'ingredients', header: 'Ingredients', render: (m) => m.ingredients.length },
    {
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      render: (meal) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => openForm(meal)}>
            Edit
          </Button>
          <Button variant="ghost" className="text-danger" onClick={() => openDelete(meal)}>
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-ink">Meals</h1>
        <Button onClick={() => openForm()}>Add meal</Button>
      </div>

      <div className="mt-4 max-w-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search meals..."
          aria-label="Search meals"
          className={inputClass}
        />
      </div>

      <div className="mt-4">
        {error ? (
          <div className="rounded-xl bg-card p-6 text-sm shadow-sm">
            <p className="text-danger">{error.message}</p>
            <Button className="mt-3" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : isPending ? (
          <p className="text-sm text-muted">Loading meals...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={visible}
            emptyMessage={search ? 'No meals match your search.' : 'No meals yet.'}
          />
        )}
      </div>

      <Modal
        open={form.open}
        title={form.meal ? 'Edit meal' : 'Add meal'}
        onClose={closeForm}
        wide
      >
        <MealForm
          key={form.meal?.id ?? 'new'}
          meal={form.meal}
          submitting={saveMutation.isPending}
          serverError={saveMutation.error?.message}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(mealToDelete)}
        title="Delete meal"
        message={`Delete "${mealToDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMeal.isPending}
        error={deleteMeal.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => setMealToDelete(null)}
      />
    </div>
  )
}