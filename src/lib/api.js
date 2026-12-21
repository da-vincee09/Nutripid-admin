import { supabase } from '@/lib/supabase'

// Base address of the FastAPI backend, set in the .env file of the admin site.
const BASE_URL = import.meta.env.VITE_API_URL

// Error thrown for any failed request. It carries the HTTP status as well as
// the message, so callers can react to specific cases, for example
// AuthProvider signs out on 401 and RequireAdmin shows "No admin access"
// on 403.
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

// Turns the backend's "detail" field into one readable string for the UI.
function readableDetail(detail) {
  // Errors raised by the backend directly are plain strings.
  if (typeof detail === 'string') return detail

  // FastAPI validation errors arrive as [{ loc: ['body', 'field'], msg }]
  if (Array.isArray(detail)) {
    return detail
      // loc starts with "body", so slice(1) drops it and leaves the field
      // name, giving messages like "name: Field required".
      .map((item) => `${item.loc?.slice(1).join('.')}: ${item.msg}`)
      .join('; ')
  }

  // Fallback when the response has no usable detail.
  return 'Something went wrong'
}

// The one function every request goes through. Adds the login token,
// encodes the body, and converts failures into ApiError.
//   path:   the endpoint, for example '/admin/meals'
//   method: HTTP method, GET by default
//   body:   a plain object (sent as JSON) or FormData (sent as a file upload)
// Resolves with the parsed JSON, or null for an empty response.
export async function api(path, { method = 'GET', body } = {}) {
  // The token is read fresh on every request, so a refreshed token is used
  // automatically and an expired one isn't reused from an old variable.
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  // FormData sets its own Content-Type (with the multipart boundary).
  const isForm = body instanceof FormData

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      // Only set when there is a JSON body. The && spread adds the header
      // when the condition is true, and adds nothing when it is false.
      ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
      // Sent only when signed in. The backend uses it to identify the admin.
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  // 204 means success with no content (for example after a delete), so
  // there is no JSON to parse.
  if (response.status === 204) return null

  // The catch returns null if the body isn't valid JSON, such as an HTML
  // error page from a proxy, so the code below doesn't crash on it.
  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      // FastAPI uses "detail", and some responses use "message".
      readableDetail(payload?.detail ?? payload?.message),
      response.status,
    )
  }

  return payload
}