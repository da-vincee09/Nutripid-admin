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

const FILTERS = [
  { value: 'all', label: 'All ingredients' },
  { value: 'no-group', label: 'Missing food group' },
  { value: 'no-price', label: 'No prices' },
]

export default function IngredientsPage() {
  const { data: ingredients = [], isPending, error, refetch } = useIngredients()
  const createIngredient = useCreateIngredient()
  const updateIngredient = useUpdateIngredient()
  const deleteIngredient = useDeleteIngredient()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({ open: false, ingredient: null })
  const [toDelete, setToDelete] = useState(null)

  const saveMutation = form.ingredient ? updateIngredient : createIngredient

  const missingGroup = ingredients.filter((i) => !i.food_group).length
  const missingPrice = ingredients.filter((i) => i.prices.length === 0).length

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return ingredients.filter((i) => {
      if (!i.name.toLowerCase().includes(term)) return false
      if (filter === 'no-group') return !i.food_group
      if (filter === 'no-price') return i.prices.length === 0
      return true
    })
  }, [ingredients, search, filter])

  function openForm(ingredient = null) {
    createIngredient.reset()
    updateIngredient.reset()
    setForm({ open: true, ingredient })
  }

  function closeForm() {
    setForm({ open: false, ingredient: null })
  }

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

  function openDelete(ingredient) {
    deleteIngredient.reset()
    setToDelete(ingredient)
  }

  async function confirmDelete() {
    try {
      await deleteIngredient.mutateAsync(toDelete.id)
      setToDelete(null)
    } catch {
      // Shown inside the dialog via deleteIngredient.error.
    }
  }

  const columns = [
    { key: 'name', header: 'Ingredient', render: (i) => <span className="font-medium">{i.name}</span> },
    {
      key: 'food_group',
      header: 'Food group',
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
            emptyMessage={
              search || filter !== 'all' ? 'No ingredients match.' : 'No ingredients yet.'
            }
          />
        )}
      </div>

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