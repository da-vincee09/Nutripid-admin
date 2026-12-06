# Nutripid Admin

Admin dashboard for managing Nutripid's meals, ingredients, and usage stats. Built with React, Vite, Tailwind CSS, and Supabase auth.

## Features

- **Dashboard**: catalog stats (meals, ingredients, missing food groups or prices) and usage stats (users, pantry items, planned meals, favorites, most favorited and planned meals, weekly trends)
- **Meals**: add, edit, delete, with image upload or pasted URL
- **Ingredients**: manage food groups, prices, and allergen categories
- **Settings**: light, dark, or system theme
- **Admin-only access**: sign-in is checked against the backend (`/admin/me`)

## Tech stack

- React 19, Vite, React Router
- Tailwind CSS v4
- TanStack Query
- Supabase Auth (email and password)
- Backend: FastAPI (Nutripid backend on Render)

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The app runs at `http://localhost:5173`.

## Environment variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL, e.g. `https://nutripid-backend.onrender.com/api/v1` |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (publishable) key. Never use the service role key |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Admin access

An account can use the admin only if the backend marks it as an admin
(`is_admin` flag in the user's `app_metadata` in Supabase). Other accounts see
a "No admin access" message.

## Deployment

1. Push to GitHub and import the repo in Vercel (Vite preset).
2. Add the three environment variables above in Vercel.
3. Add the Vercel URL to `CORS_ORIGINS` on the backend (Render), with no trailing slash.
4. Add the Vercel URL to Supabase, under Authentication, URL Configuration.

`vercel.json` rewrites all routes to `index.html` so page refreshes work.

## Project structure

```
src/
├── auth/         # auth provider and admin route guard
├── components/   # shared UI (layout, table, modal, form field)
├── features/     # meals, ingredients, stats (API hooks, pages, forms)
├── lib/          # api client, formatting, supabase client
├── pages/        # dashboard, login, settings, not found
└── theme/        # light/dark theme provider
```

## Notes

The Render free tier sleeps when idle, so the first request after a pause can
take up to a minute.