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

// Filter buttons above the table. These are the status values the backend
// uses, plus 'all' for no filter.
const FILTERS = ['pending', 'approved', 'rejected', 'all']
// Formats dates like "Jan 5, 2026". Created once, since building a
// formatter on every render is wasteful.
const dateFmt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' })

// Badge colors for each status.
const badge = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

// Pre-fills the meal form from a suggestion; the admin adds quantities, prices, food groups.
function toDraft(s) {
  // The contributor is credited inside the description, if they chose to be.
  const credit = s.contributor_name ? `Contributed by ${s.contributor_name}.` : ''
  return {
    name: s.name,
    // filter(Boolean) drops the empty parts, so there are no stray spaces.
    description: [s.description, credit].filter(Boolean).join(' '),
    image_url: s.image_url ?? '',
    // The suggestion's steps are one text block with numbered lines
    // ("1. ...", "2) ..."). Each line becomes a step, with the number
    // removed because the form adds its own numbering.
    steps: s.steps_text
      .split('\n')
      .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter(Boolean),
  }
}

// Admin page for reviewing recipe suggestions from users. The admin can
// reject a suggestion, or approve it by creating a meal from it, and can
// delete suggestions. The data and requests come from suggestionsApi and
// mealsApi, while this page owns which dialog is open.
export default function SuggestionsPage() {
  // Starts on pending, since those are the ones that need action.
  const [filter, setFilter] = useState('pending')
  const { data: rows = [], isPending, error, refetch } = useSuggestions(
    // The hook expects no status for "all".
    filter === 'all' ? undefined : filter,
  )
  const update = useUpdateSuggestion()
  const remove = useDeleteSuggestion()
  const createMeal = useCreateMeal()

  // The suggestion open in the review modal, or null.
  const [selected, setSelected] = useState(null)
  // The admin's note to the user. Shared by the review and create steps.
  const [note, setNote] = useState('')
  // The suggestion being turned into a meal (second modal), or null.
  const [draftFor, setDraftFor] = useState(null)
  // The suggestion waiting for delete confirmation, or null.
  const [toDelete, setToDelete] = useState(null)

  // Opens the review modal. The note starts from any earlier one, and the
  // old error is cleared.
  function openReview(s) {
    update.reset()
    setNote(s.admin_note ?? '')
    setSelected(s)
  }

  // Marks the suggestion as rejected, with the optional note.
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

  // Moves from the review modal to the meal form. Nothing is approved yet,
  // that happens only after the meal is saved.
  function startCreate() {
    createMeal.reset()
    update.reset()
    setDraftFor(selected)
    setSelected(null)
  }

  // Two steps in order: create the meal, then mark the suggestion approved
  // and link it to that meal. If the meal fails, the suggestion stays
  // pending, and the form stays open to try again.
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

  // The dialog only closes if the delete worked.
  async function confirmDelete() {
    try {
      await remove.mutateAsync(toDelete.id)
      setToDelete(null)
    } catch {
      // shown in the dialog
    }
  }

  // Column definitions for DataTable. render builds custom cell content.
  const columns = [
    { key: 'name', header: 'Dish', render: (s) => <span className="font-medium">{s.name}</span> },
    // No contributor name means the user chose not to be credited.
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
      // Not a data field, only a column for the buttons, so it has no header.
      key: 'actions',
      header: '',
      className: 'text-right whitespace-nowrap',
      render: (s) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => openReview(s)}>
            Review
          </Button>
          {/* Clears any earlier delete error before opening the dialog. */}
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

      {/* Status filter. The active one is filled, the others are plain. */}
      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} variant={filter === f ? 'primary' : 'ghost'} onClick={() => setFilter(f)}>
            {capitalize(f)}
          </Button>
        ))}
      </div>

      {/* One of three states: failed (with retry), loading, or the table. */}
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

      {/* Step 1, review: shows the full suggestion and lets the admin
          reject it, or continue to create a meal from it. */}
      <Modal open={Boolean(selected)} title="Review suggestion" onClose={() => setSelected(null)} wide>
        {/* selected is null while the modal is closed, so this guard avoids
            reading fields from nothing. */}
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
            {/* whitespace-pre-wrap keeps the line breaks of the text blocks. */}
            <div>
              <h4 className="font-semibold text-ink">Ingredients</h4>
              <p className="mt-1 whitespace-pre-wrap text-ink">{selected.ingredients_text}</p>
            </div>
            <div>
              <h4 className="font-semibold text-ink">Steps</h4>
              <p className="mt-1 whitespace-pre-wrap text-ink">{selected.steps_text}</p>
            </div>
            {/* The note is shown to the user in the app, on their My
                Suggestions screen. */}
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

      {/* Step 2, create the meal: the normal meal form, pre-filled from the
          suggestion. Saving the meal also approves the suggestion. */}
      <Modal open={Boolean(draftFor)} title="Create meal from suggestion" onClose={() => setDraftFor(null)} wide>
        {draftFor && (
          <>
            {/* The ingredients are free text, so they are shown for reference
                while the admin picks real ingredients in the form. */}
            <div className="mb-4 rounded-lg bg-muted/10 p-3 text-sm">
              <p className="font-semibold text-ink">Suggested ingredients (for reference)</p>
              <p className="mt-1 whitespace-pre-wrap text-ink">{draftFor.ingredients_text}</p>
            </div>
            {/* The key remounts the form for each suggestion, so its fields
                start from that suggestion's draft. */}
            <MealForm
              key={`draft-${draftFor.id}`}
              meal={null}
              draft={toDraft(draftFor)}
              // Busy during both steps: creating the meal, then approving.
              submitting={createMeal.isPending || update.isPending}
              serverError={createMeal.error?.message ?? update.error?.message}
              onSubmit={handleCreateMeal}
              onCancel={() => setDraftFor(null)}
            />
          </>
        )}
      </Modal>

      {/* Delete confirmation. Open whenever toDelete holds a suggestion. */}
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