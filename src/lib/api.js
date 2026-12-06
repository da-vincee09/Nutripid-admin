import { supabase } from '@/lib/supabase'

const BASE_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

function readableDetail(detail) {
  if (typeof detail === 'string') return detail

  // FastAPI validation errors arrive as [{ loc: ['body', 'field'], msg }]
  if (Array.isArray(detail)) {
    return detail
      .map((item) => `${item.loc?.slice(1).join('.')}: ${item.msg}`)
      .join('; ')
  }

  return 'Something went wrong'
}

export async function api(path, { method = 'GET', body } = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  // FormData sets its own Content-Type (with the multipart boundary).
  const isForm = body instanceof FormData

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      readableDetail(payload?.detail ?? payload?.message),
      response.status,
    )
  }

  return payload
}