// Food groups an ingredient can belong to. value is what the backend stores
// and sends, label is what the admin sees. Go, Grow and Glow are the
// Philippine food group guide categories, and "other" covers anything that
// doesn't fit them. Add an entry here to add an option to every dropdown
// that uses this list.
export const FOOD_GROUPS = [
  { value: 'go', label: 'Go (energy)' },
  { value: 'grow', label: 'Grow (body-building)' },
  { value: 'glow', label: 'Glow (protective)' },
  { value: 'other', label: 'Other' },
]

// Turns a stored value like 'grow' into its readable label. Falls back to
// the raw value if it isn't in the list, so an unexpected value from the
// backend still shows something instead of a blank cell.
export const foodGroupLabel = (value) =>
  FOOD_GROUPS.find((g) => g.value === value)?.label ?? value