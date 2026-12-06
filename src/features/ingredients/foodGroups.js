export const FOOD_GROUPS = [
  { value: 'go', label: 'Go (energy)' },
  { value: 'grow', label: 'Grow (body-building)' },
  { value: 'glow', label: 'Glow (protective)' },
  { value: 'other', label: 'Other' },
]

export const foodGroupLabel = (value) =>
  FOOD_GROUPS.find((g) => g.value === value)?.label ?? value