// Formats numbers as Philippine pesos, like "₱1,250.00". Created once and
// reused, since building a formatter on every call is wasteful.
const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

// The API sends Decimals as strings ("45.00"), so always convert first.
// A missing or non-numeric value shows as ₱0.00 instead of "NaN".
export const formatPeso = (value) => peso.format(Number(value) || 0)

// Uppercases the first letter, for showing stored values like 'easy' or
// 'pending' as "Easy" and "Pending". Returns an empty string for empty or
// missing input, so it never throws.
export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : ''