import { useMemo, useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import { FOOD_GROUPS } from '@/features/ingredients/foodGroups'
import { useAllergenCategories } from '@/features/ingredients/ingredientsApi'
import { useUnits } from '@/features/meals/mealsApi'
import { inputClass } from '@/lib/styles'

// Gives each price row a stable key. Rows can be removed from the middle,
// so the array index can't be used as the React key.
let keyCounter = 0
const nextKey = () => `price-${++keyCounter}`

// Form for creating or editing an ingredient: name, food group, prices per
// unit, and allergen categories. Pass `ingredient` to edit, or leave it out
// to create. The parent owns the request, so this only collects and
// validates input, then calls onSubmit with the payload the API expects.
export default function IngredientForm({
  ingredient,
  // True while the parent is saving, to disable the buttons.
  submitting,
  // Error text from a failed save, shown at the top of the form.
  serverError,
  onSubmit,
  onCancel,
}) {
  // Unit names for the price dropdowns, shared with the meals feature so
  // both use the same units.
  const { data: units = [] } = useUnits()
  // Categories that already exist on other ingredients.
  const { data: knownCategories = [], isPending: categoriesLoading } =
    useAllergenCategories()

  // Every field starts from the existing ingredient when editing, or empty
  // when creating.
  const [name, setName] = useState(ingredient?.name ?? '')
  const [foodGroup, setFoodGroup] = useState(ingredient?.food_group ?? '')
  // Prices are kept as strings while typing, and converted to numbers on
  // submit. The function form of useState runs the mapping only once.
  const [prices, setPrices] = useState(() =>
    (ingredient?.prices ?? []).map((p) => ({
      key: nextKey(),
      unit: p.unit,
      price: String(Number(p.price_per_unit)),
    })),
  )
  // Categories ticked for this ingredient.
  const [selected, setSelected] = useState(ingredient?.allergen_categories ?? [])
  const [extra, setExtra] = useState([]) // categories typed in this session
  const [newCategory, setNewCategory] = useState('')
  // Validation messages by field, set when the user tries to submit.
  const [errors, setErrors] = useState({})

  // Checkbox list: existing categories, plus anything already selected, plus
  // new ones typed here. The Set removes duplicates, and the list is sorted
  // so the order doesn't jump around.
  const categoryOptions = useMemo(
    () =>
      [...new Set([...knownCategories, ...selected, ...extra])].sort((a, b) =>
        a.localeCompare(b),
      ),
    [knownCategories, selected, extra],
  )

  // Ticks the category if it is off, and unticks it if it is on.
  function toggleCategory(category) {
    setSelected((list) =>
      list.includes(category) ? list.filter((c) => c !== category) : [...list, category],
    )
  }

  // Adds a category typed by the admin and ticks it right away.
  function addCategory() {
    const value = newCategory.trim()
    if (!value) return
    // Matches ignoring case, so typing "dairy" reuses "Dairy" instead of
    // creating a near-duplicate.
    const existing = categoryOptions.find((c) => c.toLowerCase() === value.toLowerCase())
    const category = existing ?? value
    if (!existing) setExtra((list) => [...list, category])
    setSelected((list) => (list.includes(category) ? list : [...list, category]))
    setNewCategory('')
  }

  // Changes one field of one price row, found by its key.
  function updatePrice(key, changes) {
    setPrices((rows) => rows.map((r) => (r.key === key ? { ...r, ...changes } : r)))
  }

  function handleSubmit(event) {
    event.preventDefault()

    // Rows the admin never touched are ignored instead of flagged, so an
    // empty row left on screen doesn't block saving.
    const filled = prices.filter((p) => p.unit || p.price !== '')
    const found = {}
    if (!name.trim()) found.name = 'Required'
    if (!foodGroup) {
      found.foodGroup = 'Pick a food group. Ingredients without one are skipped in nutrition checks.'
    }
    // Half-filled rows come first, then duplicate units, so only one price
    // message shows at a time.
    if (filled.some((p) => !p.unit || !(Number(p.price) > 0))) {
      found.prices = 'Each price needs a unit and an amount above 0.'
    } else if (new Set(filled.map((p) => p.unit)).size !== filled.length) {
      found.prices = 'Each unit can only have one price.'
    }

    // Stops here and shows the messages if anything failed.
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // Converts the form state into the shape the backend expects.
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

      {/* Prices: one row per unit, used for the grocery cost estimates. */}
      <section>
        <h3 className="text-sm font-semibold text-ink">Prices</h3>
        <p className="mt-1 text-xs text-muted">
          Price per unit, used for grocery cost estimates. Use the same units your meals use.
        </p>
        <div className="mt-3 space-y-2">
          {prices.length === 0 && <p className="text-sm text-muted">No prices yet.</p>}
          {prices.map((row) => {
            // If a saved unit is no longer in the units list, it is added
            // back so the dropdown doesn't silently show it as empty.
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
        {/* Adds an empty row, which is ignored on submit if left blank. */}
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

      {/* Allergen categories: tick existing ones or add a new one. The meal
          recommendations use these to hide meals from users who avoid them. */}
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
            // Enter adds the category. preventDefault stops it from
            // submitting the whole form.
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
        {/* The label changes with the mode: creating or editing. */}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : ingredient ? 'Save changes' : 'Create ingredient'}
        </Button>
      </div>
    </form>
  )
}