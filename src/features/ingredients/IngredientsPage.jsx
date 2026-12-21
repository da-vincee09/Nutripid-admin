import { useMemo, useState } from 'react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import DataTable from '@/components/DataTable'
import Modal from '@/components/Modal'
import IngredientForm from '@/features/ingredients/IngredientForm'
import { foodGroupLabel } from '@/features/ingredients/foodGroups'
import {
  useCreateIngredient,
  useDeleteIngredient,
  useIngredients,
  useUpdateIngredient,
} from '@/features/ingredients/ingredientsApi'
import { formatPeso } from '@/lib/format'
import { inputClass } from '@/lib/styles'

// Options for the filter dropdown. The last two help the admin find
// ingredients that still need data filled in.
const FILTERS = [
  { value: 'all', label: 'All ingredients' },
  { value: 'no-group', label: 'Missing food group' },
  { value: 'no-price', label: 'No prices' },
]

// Admin page for managing ingredients: search, filter, add, edit and
// delete. It owns the page state (search, filter, which dialog is open),
// while the data and requests come from the hooks in ingredientsApi.
export default function IngredientsPage() {
  const { data: ingredients = [], isPending, error, refetch } = useIngredients()
  const createIngredient = useCreateIngredient()
  const updateIngredient = useUpdateIngredient()
  const deleteIngredient = useDeleteIngredient()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  // One state for the add/edit modal. ingredient is null when adding, or
  // the row being edited.
  const [form, setForm] = useState({ open: false, ingredient: null })
  // The ingredient waiting for delete confirmation, or null when none.
  const [toDelete, setToDelete] = useState(null)

  // The form shows the loading state and errors of whichever request it is
  // using: update when editing, create when adding.
  const saveMutation = form.ingredient ? updateIngredient : createIngredient

  // Counts for the summary line under the title.
  const missingGroup = ingredients.filter((i) => !i.food_group).length
  const missingPrice = ingredients.filter((i) => i.prices.length === 0).length

  // Applies the search and the filter together. Recomputed only when one of
  // them or the data changes.
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return ingredients.filter((i) => {
      if (!i.name.toLowerCase().includes(term)) return false
      if (filter === 'no-group') return !i.food_group
      if (filter === 'no-price') return i.prices.length === 0
      return true
    })
  }, [ingredients, search, filter])

  // Opens the modal to add (no argument) or edit (pass the row). The
  // mutations are reset first so an old error doesn't show in the new form.
  function openForm(ingredient = null) {
    createIngredient.reset()
    updateIngredient.reset()
    setForm({ open: true, ingredient })
  }

  function closeForm() {
    setForm({ open: false, ingredient: null })
  }

  // Saves the form's payload, then closes the modal. mutateAsync throws on
  // failure, so the modal stays open when the save fails.
  async function handleSubmit(body) {
    try {
      if (form.ingredient) {
        await updateIngredient.mutateAsync({ id: form.ingredient.id, body })
      } else {
        await createIngredient.mutateAsync(body)
      }
      closeForm()
    } catch {
      // Shown inside the form via saveMutation.error.
    }
  }

  // Opens the delete confirmation, clearing any earlier delete error.
  function openDelete(ingredient) {
    deleteIngredient.reset()
    setToDelete(ingredient)
  }

  // Same pattern as handleSubmit: the dialog only closes if the delete worked.
  async function confirmDelete() {
    try {
      await deleteIngredient.mutateAsync(toDelete.id)
      setToDelete(null)
    } catch {
      // Shown inside the dialog via deleteIngredient.error.
    }
  }

  // Column definitions for DataTable. render builds custom cell content.
  const columns = [
    { key: 'name', header: 'Ingredient', render: (i) => <span className="font-medium">{i.name}</span> },
    {
      key: 'food_group',
      header: 'Food group',
      // A red "Missing" badge makes ingredients without a group stand out.
      render: (i) =>
        i.food_group ? (
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
            {foodGroupLabel(i.food_group)}
          </span>
        ) : (
          <span className="rounded-full bg-danger/10 px-2 py-0.5 text-xs font-medium text-danger">
            Missing
          </span>
        ),
    },
    {
      key: 'prices',
      header: 'Prices',
      // Shown like "₱10.00/kg, ₱5.00/pc".
      render: (i) =>
        i.prices.length === 0 ? (
          <span className="text-muted">None</span>
        ) : (
          i.prices.map((p) => `${formatPeso(p.price_per_unit)}/${p.unit}`).join(', ')
        ),
    },
    {
      key: 'allergens',
      header: 'Allergen categories',
      render: (i) => (i.allergen_categories.length ? i.allergen_categories.join(', ') : '—'),
    },
    {
      // Not a data field, only a column for the buttons, so it has no header.
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      render: (ingredient) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => openForm(ingredient)}>
            Edit
          </Button>
          <Button variant="ghost" className="text-danger" onClick={() => openDelete(ingredient)}>
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-ink">Ingredients</h1>
        <Button onClick={() => openForm()}>Add ingredient</Button>
      </div>

      {/* Summary counts, hidden until the data has loaded successfully. */}
      {!isPending && !error && (
        <p className="mt-1 text-sm text-muted">
          {ingredients.length} ingredients · {missingGroup} missing a food group ·{' '}
          {missingPrice} without prices
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ingredients..."
          aria-label="Search ingredients"
          className={`${inputClass} max-w-sm`}
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter"
          className={`${inputClass} w-48`}
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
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
          <p className="text-sm text-muted">Loading ingredients...</p>
        ) : (
          <DataTable
            columns={columns}
            rows={visible}
            // Tells "nothing matches your search" apart from "no data at all".
            emptyMessage={
              search || filter !== 'all' ? 'No ingredients match.' : 'No ingredients yet.'
            }
          />
        )}
      </div>

      {/* Add/edit modal. The key remounts the form for each ingredient, so
          its fields reset instead of keeping the previous values. */}
      <Modal
        open={form.open}
        title={form.ingredient ? 'Edit ingredient' : 'Add ingredient'}
        onClose={closeForm}
        wide
      >
        <IngredientForm
          key={form.ingredient?.id ?? 'new'}
          ingredient={form.ingredient}
          submitting={saveMutation.isPending}
          serverError={saveMutation.error?.message}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>

      {/* Delete confirmation. Open whenever toDelete holds an ingredient. */}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete ingredient"
        message={`Delete "${toDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteIngredient.isPending}
        error={deleteIngredient.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}