import Button from '@/components/Button'
import Modal from '@/components/Modal'

// Reusable "are you sure?" popup, built on Modal. The parent owns all the
// state (open, loading, error) and the actions, so this component only
// displays them. The confirm button is red, so it suits destructive actions
// such as deleting or rejecting.
export default function ConfirmDialog({
  // Whether the dialog is visible.
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  // True while the confirmed action is running.
  loading = false,
  // Error text from a failed action, shown inside the dialog so the user
  // can see it and try again without losing their place.
  error,
  onConfirm,
  onCancel,
}) {
  return (
    // Closing the modal any other way (backdrop, Escape) counts as cancel.
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-ink">{message}</p>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        {/* Both buttons are disabled while loading, so the action can't be
            sent twice or cancelled halfway. */}
        <Button variant="ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Working...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}