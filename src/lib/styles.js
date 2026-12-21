// Shared Tailwind classes for every text input, select and textarea in the
// admin website, so they all look and behave the same. Add width or spacing
// at the call site, for example `${inputClass} w-32`.
export const inputClass =
  // Full width with a thin border and rounded corners. The default browser
  // focus ring is removed (outline-none), so the border turning brand
  // colored on focus is the only focus indicator.
  'w-full rounded-lg border border-muted/40 bg-field px-3 py-2 text-sm text-ink outline-none focus:border-brand'