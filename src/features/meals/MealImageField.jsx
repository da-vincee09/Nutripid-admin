import { useRef, useState } from 'react'
import Button from '@/components/Button'
import { useUploadMealImage } from '@/features/meals/mealsApi'

// File types and size the picker accepts. The checks below run in the
// browser for a quick message, and the same limits should be enforced by
// the backend.
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

// Image picker for the meal form: shows a preview, uploads the chosen file,
// and reports the resulting URL to the parent. The parent owns the URL.
//   value:         current image URL ('' when there is none)
//   onChange:      called with the new URL, or '' when removed
//   onBusyChange:  optional, called with true/false around an upload so the
//                  parent can block saving while it runs
export default function MealImageField({ value, onChange, onBusyChange }) {
  // Reference to the hidden file input, so the styled button can open it.
  const inputRef = useRef(null)
  const upload = useUploadMealImage()
  // Validation or upload error shown under the field.
  const [error, setError] = useState('')

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be picked again
    // The user closed the picker without choosing anything.
    if (!file) return

    setError('')
    // Rejected before uploading, so a wrong file never reaches the server.
    if (!ALLOWED.includes(file.type)) {
      setError('Use a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.')
      return
    }

    // The ?. means the busy callback is optional. finally makes sure the
    // parent is told the upload ended, even if it failed.
    onBusyChange?.(true)
    try {
      const { url } = await upload.mutateAsync(file)
      onChange(url)
    } catch (err) {
      setError(err.message)
    } finally {
      onBusyChange?.(false)
    }
  }

  return (
    <div>
      <span className="block text-sm font-medium text-ink">Image (optional)</span>

      <div className="mt-2 flex items-center gap-4">
        {/* Preview of the current image, or a placeholder box. */}
        {value ? (
          <img
            src={value}
            alt="Meal preview"
            className="h-28 w-28 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-lg bg-muted/20 text-xs text-muted">
            No image
          </div>
        )}

        <div className="space-y-2">
          <div className="flex gap-2">
            {/* Clicking the button opens the hidden file input below. */}
            <Button
              variant="secondary"
              disabled={upload.isPending}
              onClick={() => inputRef.current?.click()}
            >
              {upload.isPending ? 'Uploading...' : value ? 'Replace image' : 'Choose image'}
            </Button>
            {/* Remove only clears the URL in the form. It doesn't delete
                the file from storage. */}
            {value && (
              <Button
                variant="ghost"
                className="text-danger"
                disabled={upload.isPending}
                onClick={() => onChange('')}
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-muted">JPG, PNG, or WebP, up to 5 MB.</p>
        </div>
      </div>

      {/* The native file input is hidden because it can't be styled well.
          accept limits the picker to the allowed types. */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        className="hidden"
      />

      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  )
}