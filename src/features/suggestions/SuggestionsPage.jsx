import { useState } from 'react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import DataTable from '@/components/DataTable'
import Modal from '@/components/Modal'
import MealForm from '@/features/meals/MealForm'
import { useCreateMeal } from '@/features/meals/mealsApi'
import {
  useDeleteSuggestion,
  useSuggestions,
  useUpdateSuggestion,
} from '@/features/suggestions/suggestionsApi'
import { capitalize } from '@/lib/format'
import { inputClass } from '@/lib/styles'

const FILTERS = ['pending', 'approved', 'rejected', 'all']
const dateFmt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' })

const badge = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

// Pre-fills the meal form from a suggestion; the admin adds quantities, prices, food groups.
function toDraft(s) {
  const credit = s.contributor_name ? `Contributed by ${s.contributor_name}.` : ''
  return {
    name: s.name,
    description: [s.description, credit].filter(Boolean).join(' '),
    image_url: s.image_url ?? '',
    steps: s.steps_text
      .split('\n')
      .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter(Boolean),
  }
}

export default function SuggestionsPage() {
  const [filter, setFilter] = useState('pending')
  const { data: rows = [], isPending, error, refetch } = useSuggestions(
    filter === 'all' ? undefined : filter,
  )
  const update = useUpdateSuggestion()
  const remove = useDeleteSuggestion()
  const createMeal = useCreateMeal()

  const [selected, setSelected] = useState(null)
  const [note, setNote] = useState('')
  const [draftFor, setDraftFor] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  function openReview(s) {
    update.reset()
    setNote(s.admin_note ?? '')
    setSelected(s)
  }

  async function reject() {
    try {
      await update.mutateAsync({
        id: selected.id,
        body: { status: 'rejected', admin_note: note.trim() || null },
      })
      setSelected(null)
    } catch {
      // shown in the modal via update.error
    }
  }

  function startCreate() {
    createMeal.reset()
    update.reset()
    setDraftFor(selected)
    setSelected(null)
  }

  async function handleCreateMeal(body) {
    try {
      const meal = await createMeal.mutateAsync(body)
      await update.mutateAsync({
        id: draftFor.id,
        body: { status: 'approved', admin_note: note.trim() || null, meal_id: meal.id },
      })
      setDraftFor(null)
    } catch {
      // shown in the form via serverError
    }
  }

  async function confirmDelete() {
    try {
      await remove.mutateAsync(toDelete.id)
      setToDelete(null)
    } catch {
      // shown in the dialog
    }
  }

  const columns = [
    { key: 'name', header: 'Dish', render: (s) => <span className="font-medium">{s.name}</span> },
    { key: 'by', header: 'Credit', render: (s) => s.contributor_name ?? 'Anonymous' },
    { key: 'date', header: 'Sent', render: (s) => dateFmt.format(new Date(s.created_at)) },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge[s.status]}`}>
          {capitalize(s.status)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      render: (s) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => openReview(s)}>
            Review
          </Button>
          <Button variant="ghost" className="text-danger" onClick={() => { remove.reset(); setToDelete(s) }}>
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Recipe suggestions</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} variant={filter === f ? 'primary' : 'ghost'} onClick={() => setFilter(f)}>
            {capitalize(f)}
          </Button>
        ))}
      </div>

      <div className="mt-4">
        {error ? (
          <div className="rounded-xl bg-card p-6 text-sm shadow-sm">
            <p className="text-danger">{error.message}</p>
            <Button className="mt-3" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : isPending ? (
          <p className="text-sm text-muted">Loading...</p>
        ) : (
          <DataTable columns={columns} rows={rows} emptyMessage="No suggestions here." />
        )}
      </div>

      {/* Review */}
      <Modal open={Boolean(selected)} title="Review suggestion" onClose={() => setSelected(null)} wide>
        {selected && (
          <div className="space-y-4 text-sm">
            {update.error && (
              <p className="rounded-lg bg-danger/10 px-3 py-2 text-danger">{update.error.message}</p>
            )}
            <div>
              <h3 className="text-lg font-semibold text-ink">{selected.name}</h3>
              <p className="text-muted">
                Credit: {selected.contributor_name ?? 'Anonymous'} · {dateFmt.format(new Date(selected.created_at))}
              </p>
              {selected.description && <p className="mt-2 text-ink">{selected.description}</p>}
            </div>
            {selected.image_url && (
              <img src={selected.image_url} alt="" className="max-h-56 rounded-lg object-cover" />
            )}
            <div>
              <h4 className="font-semibold text-ink">Ingredients</h4>
              <p className="mt-1 whitespace-pre-wrap text-ink">{selected.ingredients_text}</p>
            </div>
            <div>
              <h4 className="font-semibold text-ink">Steps</h4>
              <p className="mt-1 whitespace-pre-wrap text-ink">{selected.steps_text}</p>
            </div>
            <label className="block font-medium text-ink">
              Note to the user (optional)
              <textarea
                rows={2}
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={`${inputClass} mt-1`}
              />
            </label>
            <div className="flex justify-end gap-2 border-t border-muted/20 pt-4">
              <Button variant="ghost" className="text-danger" disabled={update.isPending} onClick={reject}>
                Reject
              </Button>
              <Button disabled={update.isPending} onClick={startCreate}>
                Approve and create meal
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create the meal from the suggestion */}
      <Modal open={Boolean(draftFor)} title="Create meal from suggestion" onClose={() => setDraftFor(null)} wide>
        {draftFor && (
          <>
            <div className="mb-4 rounded-lg bg-muted/10 p-3 text-sm">
              <p className="font-semibold text-ink">Suggested ingredients (for reference)</p>
              <p className="mt-1 whitespace-pre-wrap text-ink">{draftFor.ingredients_text}</p>
            </div>
            <MealForm
              key={`draft-${draftFor.id}`}
              meal={null}
              draft={toDraft(draftFor)}
              submitting={createMeal.isPending || update.isPending}
              serverError={createMeal.error?.message ?? update.error?.message}
              onSubmit={handleCreateMeal}
              onCancel={() => setDraftFor(null)}
            />
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete suggestion"
        message={`Delete "${toDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}