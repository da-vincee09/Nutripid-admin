const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

// The API sends Decimals as strings ("45.00"), so always convert first.
export const formatPeso = (value) => peso.format(Number(value) || 0)

export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : ''