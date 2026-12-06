import { useRef, useState } from 'react'
import Button from '@/components/Button'
import { useUploadMealImage } from '@/features/meals/mealsApi'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export default function MealImageField({ value, onChange, onBusyChange }) {
  const inputRef = useRef(null)
  const upload = useUploadMealImage()
  const [error, setError] = useState('')

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be picked again
    if (!file) return

    setError('')
    if (!ALLOWED.includes(file.type)) {
      setError('Use a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.')
      return
    }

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
            <Button
              variant="secondary"
              disabled={upload.isPending}
              onClick={() => inputRef.current?.click()}
            >
              {upload.isPending ? 'Uploading...' : value ? 'Replace image' : 'Choose image'}
            </Button>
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