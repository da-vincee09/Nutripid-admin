import { useIngredients } from '@/features/ingredients/ingredientsApi'
import { useMeals } from '@/features/meals/mealsApi'
import { useStats } from '@/features/stats/statsApi'
import { useSuggestions } from '@/features/suggestions/suggestionsApi'
import { formatPeso } from '@/lib/format'

const weekLabel = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric' })

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-muted/20 bg-card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h2 className="mt-8 text-lg font-semibold text-ink">{children}</h2>
}

function TopMeals({ title, meals, emptyText }) {
  return (
    <div className="rounded-xl border border-muted/20 bg-card p-5">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {meals.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{emptyText}</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {meals.map((meal, index) => (
            <li key={meal.meal_id} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate text-ink">
                {index + 1}. {meal.name}
              </span>
              <span className="shrink-0 font-medium text-brand">{meal.count}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function WeeklyBars({ title, points }) {
  const max = Math.max(1, ...points.map((p) => p.count))

  return (
    <div className="rounded-xl border border-muted/20 bg-card p-5">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>

      <div className="mt-4 flex h-32 items-end gap-2">
        {points.map((point) => (
          <div
            key={point.week_start}
            className="flex h-full flex-1 flex-col items-center justify-end gap-1"
            title={`Week of ${weekLabel.format(new Date(`${point.week_start}T00:00:00`))}: ${point.count}`}
          >
            <span className="text-xs text-muted">{point.count}</span>
            <div
              className={`w-full rounded-t ${point.count ? 'bg-brand' : 'bg-muted/30'}`}
              style={{ height: `${(point.count / max) * 80}%`, minHeight: point.count ? 4 : 2 }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-2">
        {points.map((point) => (
          <span key={point.week_start} className="flex-1 text-center text-xs text-muted">
            {weekLabel.format(new Date(`${point.week_start}T00:00:00`))}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Last 8 weeks, each week starting Monday.</p>
    </div>
  )
}

export default function DashboardPage() {
  const meals = useMeals()
  const ingredients = useIngredients()
  const stats = useStats()
  const pendingSuggestions = useSuggestions('pending')

  const mealList = meals.data ?? []
  const ingredientList = ingredients.data ?? []

  const total = mealList.length
  const avgCost = total
    ? mealList.reduce((sum, m) => sum + Number(m.estimated_cost), 0) / total
    : 0
  const avgTime = total
    ? Math.round(mealList.reduce((sum, m) => sum + m.cooking_time, 0) / total)
    : 0

  const catalogError = meals.error ?? ingredients.error
  const catalogLoading = meals.isPending || ingredients.isPending

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>

      <SectionTitle>Catalog</SectionTitle>
      {catalogError ? (
        <p className="mt-3 text-sm text-danger">{catalogError.message}</p>
      ) : catalogLoading ? (
        <p className="mt-3 text-sm text-muted">Loading...</p>
      ) : (
        <>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total meals" value={total} />
            <StatCard label="Average cost" value={formatPeso(avgCost)} />
            <StatCard label="Average cooking time" value={`${avgTime} min`} />
            <StatCard
              label="Meals without an image"
              value={mealList.filter((m) => !m.image_url).length}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total ingredients" value={ingredientList.length} />
            <StatCard
              label="Missing a food group"
              value={ingredientList.filter((i) => !i.food_group).length}
            />
            <StatCard
              label="Ingredients without prices"
              value={ingredientList.filter((i) => i.prices.length === 0).length}
            />
            <StatCard
              label="Pending recipe suggestions"
              value={pendingSuggestions.data?.length ?? '—'}
            />
          </div>
        </>
      )}

      <SectionTitle>Usage</SectionTitle>
      {stats.error ? (
        <p className="mt-3 text-sm text-danger">{stats.error.message}</p>
      ) : stats.isPending ? (
        <p className="mt-3 text-sm text-muted">Loading...</p>
      ) : (
        <>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Users" value={stats.data.users} />
            <StatCard label="Users who planned a meal" value={stats.data.users_with_plans} />
            <StatCard label="Pantry items" value={stats.data.pantry_items} />
            <StatCard label="Planned meals" value={stats.data.planned_meals} />
            <StatCard label="Favorites" value={stats.data.favorites} />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <TopMeals
              title="Most favorited meals"
              meals={stats.data.top_favorited}
              emptyText="No favorites yet."
            />
            <TopMeals
              title="Most planned meals"
              meals={stats.data.top_planned}
              emptyText="No planned meals yet."
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <WeeklyBars title="New users per week" points={stats.data.new_users_weekly} />
            <WeeklyBars
              title="Meals added to plans per week"
              points={stats.data.planned_meals_weekly}
            />
          </div>
        </>
      )}
    </div>
  )
}