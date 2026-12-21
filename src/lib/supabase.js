import { createClient } from '@supabase/supabase-js'

// The one Supabase client for the admin website. Import it wherever you need
// auth (AuthProvider, the api helper), so the whole app shares one session.
// The URL and anon key come from the .env file. The anon key is meant to be
// public, because what a user can access is limited by the backend and
// Supabase's row level security, not by hiding this key.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)