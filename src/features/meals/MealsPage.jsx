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

// Admin page for managing meals: search, add, edit and delete. It owns the
// page state (search text, which dialog is open), while the data and
// requests come from the hooks in mealsApi.
export default function MealsPage() {
  const { data: meals = [], isPending, error, refetch } = useMeals()
  const createMeal = useCreateMeal()
  const updateMeal = useUpdateMeal()
  const deleteMeal = useDeleteMeal()

  const [search, setSearch] = useState('')
  // One state for the add/edit modal. meal is null when adding, or the row
  // being edited.
  const [form, setForm] = useState({ open: false, meal: null })
  // The meal waiting for delete confirmation, or null when none.
  const [mealToDelete, setMealToDelete] = useState(null)

  // The form shows the loading state and errors of whichever request it is
  // using: update when editing, create when adding.
  const saveMutation = form.meal ? updateMeal : createMeal

  // Filters by name and sorts A to Z. Recomputed only when the data or the
  // search text changes. The sort runs on the array returned by filter, so
  // the cached data itself is not reordered.
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return meals
      .filter((m) => m.name.toLowerCase().includes(term))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [meals, search])

  // Opens the modal to add (no argument) or edit (pass the row). The
  // mutations are reset first so an old error doesn't show in the new form.
  function openForm(meal = null) {
    createMeal.reset()
    updateMeal.reset()
    setForm({ open: true, meal })
  }

  function closeForm() {
    setForm({ open: false, meal: null })
  }

  // Saves the form's payload, then closes the modal. mutateAsync throws on
  // failure, so the modal stays open when the save fails.
  async function handleSubmit(body) {
    try {
      if (form.meal) await updateMeal.mutateAsync({ id: form.meal.id, body })
      else await createMeal.mutateAsync(body)
      closeForm()
    } catch {
      // The error is shown inside the form via saveMutation.error.
    }
  }

  // Opens the delete confirmation, clearing any earlier delete error.
  function openDelete(meal) {
    deleteMeal.reset()
    setMealToDelete(meal)
  }

  // Same pattern as handleSubmit: the dialog only closes if the delete worked.
  async function confirmDelete() {
    try {
      await deleteMeal.mutateAsync(mealToDelete.id)
      setMealToDelete(null)
    } catch {
      // The error is shown inside the dialog via deleteMeal.error.
    }
  }

  // Column definitions for DataTable. render builds custom cell content.
  const columns = [
    {
      key: 'name',
      header: 'Meal',
      // Thumbnail next to the name, with a grey box when there is no image.
      // The empty alt is intentional, since the name is right beside it.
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
    // Calories are optional, so a dash is shown when missing.
    { key: 'calories', header: 'Calories', render: (m) => m.calories ?? '—' },
    // Shows how many ingredients, not their names, to keep rows short.
    { key: 'ingredients', header: 'Ingredients', render: (m) => m.ingredients.length },
    {
      // Not a data field, only a column for the buttons, so it has no header.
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

      {/* One of three states: failed (with retry), loading, or the table. */}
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
            // Tells "nothing matches your search" apart from "no data at all".
            emptyMessage={search ? 'No meals match your search.' : 'No meals yet.'}
          />
        )}
      </div>

      {/* Add/edit modal. The key remounts the form for each meal, so its
          fields reset instead of keeping the previous values. */}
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

      {/* Delete confirmation. Open whenever mealToDelete holds a meal. */}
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