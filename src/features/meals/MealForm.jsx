import { useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import { useIngredients } from '@/features/ingredients/ingredientsApi'
import MealImageField from '@/features/meals/MealImageField'
import { useUnits } from '@/features/meals/mealsApi'
import { capitalize } from '@/lib/format'
import { inputClass } from '@/lib/styles'

// Must match the MealDifficulty enum on the backend.
const DIFFICULTIES = ['easy', 'medium', 'hard']

// Links the ingredient inputs to the shared <datalist> of suggestions.
const INGREDIENT_LIST_ID = 'meal-ingredient-options'

// Gives each ingredient and step row a stable key. Rows can be removed or
// reordered, so the array index can't be used as the React key.
let keyCounter = 0
const nextKey = () => `row-${++keyCounter}`

// Blank rows used when the form starts empty or the admin adds a row.
const emptyIngredient = () => ({
  key: nextKey(),
  ingredient: '',
  quantity: '',
  unit: '',
  is_optional: false,
})
const emptyStep = () => ({ key: nextKey(), text: '' })

// True for whole numbers above 0. Used for minutes, servings and calories.
const isPositiveInt = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0

// One editable ingredient row: name, quantity, unit, optional flag, remove.
// It holds no state, so the form passes in the row and gets changes back
// through onChange (only the changed fields).
function IngredientRow({ row, units, canRemove, onChange, onRemove }) {
  // If a saved unit is no longer in the units list, it is added back so the
  // dropdown doesn't silently show it as empty.
  const unitOptions =
    row.unit && !units.includes(row.unit) ? [row.unit, ...units] : units

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="min-w-40 flex-1">
        {/* The list attribute gives autocomplete suggestions from the
            shared datalist, but the admin can still type anything. */}
        <input
          list={INGREDIENT_LIST_ID}
          value={row.ingredient}
          onChange={(e) => onChange({ ingredient: e.target.value })}
          placeholder="Ingredient"
          aria-label="Ingredient"
          className={inputClass}
        />
      </div>

      <input
        type="number"
        min="0"
        step="any"
        value={row.quantity}
        onChange={(e) => onChange({ quantity: e.target.value })}
        placeholder="Qty"
        aria-label="Quantity"
        className={`${inputClass} w-24`}
      />

      <select
        value={row.unit}
        onChange={(e) => onChange({ unit: e.target.value })}
        aria-label="Unit"
        className={`${inputClass} w-28`}
      >
        <option value="">Unit</option>
        {unitOptions.map((unit) => (
          <option key={unit} value={unit}>
            {unit}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-1 text-xs text-muted">
        <input
          type="checkbox"
          checked={row.is_optional}
          onChange={(e) => onChange({ is_optional: e.target.checked })}
        />
        Optional
      </label>

      {/* The last remaining row can't be removed, so a meal always has at
          least one ingredient row. */}
      <Button
        variant="ghost"
        className="text-danger"
        disabled={!canRemove}
        onClick={onRemove}
        aria-label="Remove ingredient"
      >
        ✕
      </Button>
    </div>
  )
}

// Form for creating or editing a meal: details, image, costs, ingredients
// and steps. The parent owns the request, so this only collects and
// validates input, then calls onSubmit with the payload the API expects.
//
// `meal`  = an existing meal being edited.
// `draft` = optional starting values for a NEW meal (e.g. from a recipe
//           suggestion): { name, description, image_url, steps: string[] }.
export default function MealForm({
  meal,
  draft,
  // True while the parent is saving, to disable the buttons.
  submitting,
  // Error text from a failed save, shown at the top of the form.
  serverError,
  onSubmit,
  onCancel,
}) {
  // Unit names for the dropdowns, and existing ingredients for the
  // autocomplete list.
  const { data: units = [] } = useUnits()
  const { data: ingredientOptions = [] } = useIngredients()

  // Every field starts from the meal when editing, then from the draft when
  // creating from a suggestion, then empty. Numbers are kept as strings
  // while typing and converted on submit.
  const [name, setName] = useState(meal?.name ?? draft?.name ?? '')
  const [description, setDescription] = useState(
    meal?.description ?? draft?.description ?? '',
  )
  const [imageUrl, setImageUrl] = useState(meal?.image_url ?? draft?.image_url ?? '')
  // True while MealImageField is uploading, so saving is blocked until the
  // image URL is final.
  const [uploading, setUploading] = useState(false)
  const [estimatedCost, setEstimatedCost] = useState(
    meal ? String(Number(meal.estimated_cost)) : '',
  )
  // Optional, so a missing value stays an empty string instead of "0".
  const [costOfFoodUsed, setCostOfFoodUsed] = useState(
    meal?.cost_of_food_used != null ? String(Number(meal.cost_of_food_used)) : '',
  )
  const [cookingTime, setCookingTime] = useState(meal ? String(meal.cooking_time) : '')
  const [difficulty, setDifficulty] = useState(meal?.difficulty ?? DIFFICULTIES[0])
  const [servings, setServings] = useState(meal ? String(meal.servings) : '1')
  const [calories, setCalories] = useState(meal?.calories != null ? String(meal.calories) : '')

  // The function form of useState runs the mapping only once.
  const [ingredients, setIngredients] = useState(() =>
    meal
      ? meal.ingredients.map((i) => ({
          key: nextKey(),
          ingredient: i.ingredient,
          quantity: String(Number(i.quantity)),
          unit: i.unit,
          is_optional: i.is_optional,
        }))
      : [emptyIngredient()],
  )
  // Steps come from the meal (sorted by step number), else from the draft,
  // else one empty step.
  const [steps, setSteps] = useState(() =>
    meal
      ? [...meal.instructions]
          .sort((a, b) => a.step_number - b.step_number)
          .map((s) => ({ key: nextKey(), text: s.instruction }))
      : draft?.steps?.length
        ? draft.steps.map((text) => ({ key: nextKey(), text }))
        : [emptyStep()],
  )
  // Validation messages by field, set when the admin tries to submit.
  const [errors, setErrors] = useState({})

  // Changes some fields of one ingredient row, found by its key.
  function updateIngredient(key, changes) {
    setIngredients((rows) => rows.map((r) => (r.key === key ? { ...r, ...changes } : r)))
  }

  // Swaps a step with its neighbor. direction is -1 (up) or 1 (down).
  function moveStep(index, direction) {
    setSteps((rows) => {
      const target = index + direction
      if (target < 0 || target >= rows.length) return rows
      const copy = [...rows]
      ;[copy[index], copy[target]] = [copy[target], copy[index]]
      return copy
    })
  }

  // Returns an object of error messages by field. Empty means valid.
  function validate() {
    const e = {}
    if (!name.trim()) e.name = 'Required'
    if (!(Number(estimatedCost) > 0)) e.estimatedCost = 'Enter a cost above 0'
    // Optional, but if filled it must be valid and not exceed the cost to
    // buy (food used from a pack can't cost more than the whole pack).
    if (costOfFoodUsed !== '') {
      if (!(Number(costOfFoodUsed) > 0)) {
        e.costOfFoodUsed = 'Enter a cost above 0, or leave it empty'
      } else if (Number(costOfFoodUsed) > Number(estimatedCost)) {
        e.costOfFoodUsed = 'Cannot be more than the cost to buy'
      }
    }
    if (!isPositiveInt(cookingTime)) e.cookingTime = 'Enter whole minutes above 0'
    if (!isPositiveInt(servings)) e.servings = 'Enter a whole number above 0'
    if (calories !== '' && !isPositiveInt(calories)) e.calories = 'Enter a whole number above 0'
    // One message for the whole list, shown under the ingredient rows.
    if (
      ingredients.some(
        (i) => !i.ingredient.trim() || !(Number(i.quantity) > 0) || !i.unit,
      )
    ) {
      e.ingredients = 'Every ingredient needs a name, a quantity above 0, and a unit.'
    }
    if (steps.some((s) => !s.text.trim())) {
      e.steps = 'Fill in or remove empty steps.'
    }
    return e
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    // Stops here and shows the messages if anything failed.
    if (Object.keys(found).length > 0) return

    // Converts the form state into the shape the backend expects. Empty
    // optional fields are sent as null.
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      image_url: imageUrl.trim() || null,
      estimated_cost: Number(estimatedCost),
      cost_of_food_used: costOfFoodUsed === '' ? null : Number(costOfFoodUsed),
      cooking_time: Number(cookingTime),
      difficulty,
      servings: Number(servings),
      calories: calories === '' ? null : Number(calories),
      ingredients: ingredients.map((i) => ({
        ingredient: i.ingredient.trim(),
        quantity: Number(i.quantity),
        unit: i.unit,
        is_optional: i.is_optional,
      })),
      // Step numbers are assigned by the server from this order.
      instructions: steps.map((s) => ({ instruction: s.text.trim() })),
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
        <div className="sm:col-span-2">
          <FormField label="Name" error={errors.name}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={150}
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="sm:col-span-2">
          <FormField label="Description (optional)">
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>

        {/* Image: upload a file, or paste a URL. Both write to the same
            imageUrl state, so whichever was used last wins. */}
        <div className="sm:col-span-2">
          <MealImageField
            value={imageUrl}
            onChange={setImageUrl}
            onBusyChange={setUploading}
          />

          <div className="mt-3">
            <FormField
              label="Or paste an image URL"
              hint="Optional. Uploading a file above is more reliable, since other sites can remove or block images."
            >
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </FormField>
          </div>
        </div>

        <FormField
          label="Cost to buy (₱, 1 serving)"
          error={errors.estimatedCost}
          hint="Whole packs, as in the recipe table's Cost to Buy."
        >
          <input
            type="number"
            min="0"
            step="0.01"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Cost of food used (₱, 1 serving)"
          error={errors.costOfFoodUsed}
          hint="Optional. Used to estimate the cost for more servings."
        >
          <input
            type="number"
            min="0"
            step="0.01"
            value={costOfFoodUsed}
            onChange={(e) => setCostOfFoodUsed(e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField label="Cooking time (minutes)" error={errors.cookingTime}>
          <input
            type="number"
            min="1"
            value={cookingTime}
            onChange={(e) => setCookingTime(e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField label="Difficulty">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className={inputClass}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {capitalize(d)}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Servings"
          error={errors.servings}
          hint="Meals are normalized to 1 serving."
        >
          <input
            type="number"
            min="1"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            className={inputClass}
          />
        </FormField>

        <FormField label="Calories (optional)" error={errors.calories}>
          <input
            type="number"
            min="1"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            className={inputClass}
          />
        </FormField>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-ink">Ingredients</h3>
        <p className="mt-1 text-xs text-muted">
          Pick from existing ingredients. New ones must be added under Ingredients first.
        </p>

        {/* One shared list for every row; the browser filters it as you type. */}
        <datalist id={INGREDIENT_LIST_ID}>
          {ingredientOptions.map((i) => (
            <option key={i.id} value={i.name} />
          ))}
        </datalist>

        <div className="mt-3 space-y-2">
          {ingredients.map((row) => (
            <IngredientRow
              key={row.key}
              row={row}
              units={units}
              canRemove={ingredients.length > 1}
              onChange={(changes) => updateIngredient(row.key, changes)}
              onRemove={() =>
                setIngredients((rows) => rows.filter((r) => r.key !== row.key))
              }
            />
          ))}
        </div>
        {errors.ingredients && (
          <p className="mt-2 text-xs text-danger">{errors.ingredients}</p>
        )}
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() => setIngredients((rows) => [...rows, emptyIngredient()])}
        >
          Add ingredient
        </Button>
      </section>

      {/* Steps: the order here is the order saved. The numbers are the
          position in the list, so they update when a step moves or is
          removed. */}
      <section>
        <h3 className="text-sm font-semibold text-ink">Steps</h3>
        <div className="mt-3 space-y-2">
          {steps.map((step, index) => (
            <div key={step.key} className="flex items-start gap-2">
              <span className="mt-2 w-6 shrink-0 text-sm text-muted">{index + 1}.</span>
              <textarea
                rows={2}
                value={step.text}
                onChange={(e) =>
                  setSteps((rows) =>
                    rows.map((r) =>
                      r.key === step.key ? { ...r, text: e.target.value } : r,
                    ),
                  )
                }
                maxLength={500}
                aria-label={`Step ${index + 1}`}
                className={inputClass}
              />
              <div className="flex shrink-0 gap-1">
                {/* The first step can't move up, and the last can't move
                    down. At least one step must remain. */}
                <Button
                  variant="ghost"
                  disabled={index === 0}
                  onClick={() => moveStep(index, -1)}
                  aria-label="Move step up"
                >
                  ↑
                </Button>
                <Button
                  variant="ghost"
                  disabled={index === steps.length - 1}
                  onClick={() => moveStep(index, 1)}
                  aria-label="Move step down"
                >
                  ↓
                </Button>
                <Button
                  variant="ghost"
                  className="text-danger"
                  disabled={steps.length === 1}
                  onClick={() =>
                    setSteps((rows) => rows.filter((r) => r.key !== step.key))
                  }
                  aria-label="Remove step"
                >
                  ✕
                </Button>
              </div>
            </div>
          ))}
        </div>
        {errors.steps && <p className="mt-2 text-xs text-danger">{errors.steps}</p>}
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() => setSteps((rows) => [...rows, emptyStep()])}
        >
          Add step
        </Button>
      </section>

      <div className="flex justify-end gap-2 border-t border-muted/20 pt-4">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        {/* Disabled while an image is uploading, so the meal isn't saved
            with the old or an empty image URL. */}
        <Button type="submit" disabled={submitting || uploading}>
          {submitting ? 'Saving...' : meal ? 'Save changes' : 'Create meal'}
        </Button>
      </div>
    </form>
  )
}