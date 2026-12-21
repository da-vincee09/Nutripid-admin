import { useEffect } from 'react'

// Reusable popup window. The parent owns the open state and passes
// onClose, so this component only displays the dialog. ConfirmDialog and
// the other popups are built on top of it.
export default function Modal({
  open,
  title,
  onClose,
  // Wider box for content like forms. The default suits short messages.
  wide = false,
  children,
}) {
  // Closes the modal when Escape is pressed. The listener only exists while
  // the modal is open, and is removed when it closes or unmounts.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Renders nothing when closed, so the content isn't kept in the page.
  if (!open) return null

  return (
    // Dark backdrop covering the screen. overflow-y-auto lets tall content
    // scroll inside the backdrop instead of running off the page.
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8"
      // Closes on a click on the backdrop only. The check that the target is
      // the backdrop itself stops clicks inside the dialog from closing it.
      // onMouseDown (not onClick) avoids closing when a text selection drag
      // starts inside the dialog and ends on the backdrop.
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* aria-modal and the label let screen readers treat this as a
          dialog with a name. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${wide ? 'max-w-3xl' : 'max-w-md'} rounded-xl bg-card shadow-lg`}
      >
        {/* Header: title on the left, close button on the right. */}
        <div className="flex items-center justify-between border-b border-muted/20 px-6 py-4">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}