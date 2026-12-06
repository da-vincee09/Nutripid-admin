import { useMemo, useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import { FOOD_GROUPS } from '@/features/ingredients/foodGroups'
import { useAllergenCategories } from '@/features/ingredients/ingredientsApi'
import { useUnits } from '@/features/meals/mealsApi'
import { inputClass } from '@/lib/styles'

let keyCounter = 0
const nextKey = () => `price-${++keyCounter}`

export default function IngredientForm({
  ingredient,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}) {
  const { data: units = [] } = useUnits()
  const { data: knownCategories = [], isPending: categoriesLoading } =
    useAllergenCategories()

  const [name, setName] = useState(ingredient?.name ?? '')
  const [foodGroup, setFoodGroup] = useState(ingredient?.food_group ?? '')
  const [prices, setPrices] = useState(() =>
    (ingredient?.prices ?? []).map((p) => ({
      key: nextKey(),
      unit: p.unit,
      price: String(Number(p.price_per_unit)),
    })),
  )
  const [selected, setSelected] = useState(ingredient?.allergen_categories ?? [])
  const [extra, setExtra] = useState([]) // categories typed in this session
  const [newCategory, setNewCategory] = useState('')
  const [errors, setErrors] = useState({})

  const categoryOptions = useMemo(
    () =>
      [...new Set([...knownCategories, ...selected, ...extra])].sort((a, b) =>
        a.localeCompare(b),
      ),
    [knownCategories, selected, extra],
  )

  function toggleCategory(category) {
    setSelected((list) =>
      list.includes(category) ? list.filter((c) => c !== category) : [...list, category],
    )
  }

  function addCategory() {
    const value = newCategory.trim()
    if (!value) return
    const existing = categoryOptions.find((c) => c.toLowerCase() === value.toLowerCase())
    const category = existing ?? value
    if (!existing) setExtra((list) => [...list, category])
    setSelected((list) => (list.includes(category) ? list : [...list, category]))
    setNewCategory('')
  }

  function updatePrice(key, changes) {
    setPrices((rows) => rows.map((r) => (r.key === key ? { ...r, ...changes } : r)))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const filled = prices.filter((p) => p.unit || p.price !== '')
    const found = {}
    if (!name.trim()) found.name = 'Required'
    if (!foodGroup) {
      found.foodGroup = 'Pick a food group. Ingredients without one are skipped in nutrition checks.'
    }
    if (filled.some((p) => !p.unit || !(Number(p.price) > 0))) {
      found.prices = 'Each price needs a unit and an amount above 0.'
    } else if (new Set(filled.map((p) => p.unit)).size !== filled.length) {
      found.prices = 'Each unit can only have one price.'
    }

    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit({
      name: name.trim(),
      food_group: foodGroup,
      prices: filled.map((p) => ({ unit: p.unit, price_per_unit: Number(p.price) })),
      allergen_categories: selected,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {serverError && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" error={errors.name}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            className={inputClass}
          />
        </FormField>

        <FormField label="Food group" error={errors.foodGroup}>
          <select
            value={foodGroup}
            onChange={(e) => setFoodGroup(e.target.value)}
            className={inputClass}
          >
            <option value="">Select...</option>
            {FOOD_GROUPS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-ink">Prices</h3>
        <p className="mt-1 text-xs text-muted">
          Price per unit, used for grocery cost estimates. Use the same units your meals use.
        </p>
        <div className="mt-3 space-y-2">
          {prices.length === 0 && <p className="text-sm text-muted">No prices yet.</p>}
          {prices.map((row) => {
            const unitOptions =
              row.unit && !units.includes(row.unit) ? [row.unit, ...units] : units
            return (
              <div key={row.key} className="flex items-center gap-2">
                <select
                  value={row.unit}
                  onChange={(e) => updatePrice(row.key, { unit: e.target.value })}
                  aria-label="Unit"
                  className={`${inputClass} w-32`}
                >
                  <option value="">Unit</option>
                  {unitOptions.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.price}
                  onChange={(e) => updatePrice(row.key, { price: e.target.value })}
                  placeholder="₱ per unit"
                  aria-label="Price per unit"
                  className={`${inputClass} w-36`}
                />
                <Button
                  variant="ghost"
                  className="text-danger"
                  onClick={() => setPrices((rows) => rows.filter((r) => r.key !== row.key))}
                  aria-label="Remove price"
                >
                  ✕
                </Button>
              </div>
            )
          })}
        </div>
        {errors.prices && <p className="mt-2 text-xs text-danger">{errors.prices}</p>}
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() =>
            setPrices((rows) => [...rows, { key: nextKey(), unit: '', price: '' }])
          }
        >
          Add price
        </Button>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-ink">Allergen categories</h3>
        <p className="mt-1 text-xs text-muted">
          Users who avoid a category won&rsquo;t be shown meals with this ingredient.
        </p>

        {categoriesLoading ? (
          <p className="mt-3 text-sm text-muted">Loading...</p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {categoryOptions.length === 0 && (
              <p className="text-sm text-muted">No categories yet.</p>
            )}
            {categoryOptions.map((category) => (
              <label key={category} className="flex items-center gap-1.5 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={selected.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                {category}
              </label>
            ))}
          </div>
        )}

        <div className="mt-3 flex max-w-sm gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCategory()
              }
            }}
            maxLength={50}
            placeholder="Add a category"
            aria-label="New allergen category"
            className={inputClass}
          />
          <Button variant="secondary" onClick={addCategory}>
            Add
          </Button>
        </div>
      </section>

      <div className="flex justify-end gap-2 border-t border-muted/20 pt-4">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : ingredient ? 'Save changes' : 'Create ingredient'}
        </Button>
      </div>
    </form>
  )
}