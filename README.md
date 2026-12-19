# Nutripid (Admin)

Admin dashboard for managing Nutripid's meals, ingredients, and user recipe suggestions, and for viewing usage stats. Built with React, Vite, Tailwind CSS, and Supabase Auth.

## Features

- **Dashboard**: catalog stats (meals, ingredients, ingredients missing a food group or price), usage stats (users, pantry items, planned meals, favorites, most favorited and planned meals, weekly trends), and a card for pending recipe suggestions
- **Meals**: add, edit, and delete meals, with image upload or a pasted image URL
- **Ingredients**: manage food groups, prices, and allergen categories
- **Recipe Suggestions**: review recipes sent by app users, filter by status, update or delete them, and start a new meal from a suggestion
- **Settings**: light, dark, or system theme
- **Admin-only access**: sign-in is checked against the backend (`/admin/me`)

## Tech Stack

- React 19, Vite, React Router
- Tailwind CSS v4
- TanStack Query
- Supabase Auth (email and password)
- Backend: the Nutripid FastAPI service hosted on Render

## Getting Started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The app runs at `http://localhost:5173`.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL, e.g. `https://nutripid-backend.onrender.com/api/v1` |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon (publishable) key. Never use the service-role key |

Vite bundles these values into the site, so only public values belong here.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Admin Access

An account can use the admin site only if the backend marks it as an admin (`is_admin` in the user's `app_metadata` in Supabase). Other accounts see a "No admin access" message. The backend enforces this on every admin request, so hiding a page in the browser is not the only protection.

## Deployment

1. Push to GitHub and import the repo in Vercel (Vite preset).
2. Add the three environment variables above in Vercel.
3. Add the Vercel URL to `CORS_ORIGINS` on the backend (Render), with no trailing slash.
4. Add the Vercel URL in Supabase under Authentication, URL Configuration.

`vercel.json` rewrites all routes to `index.html` so page refreshes work.

## Project Structure

```text
src/
├── auth/         Auth provider and admin route guard
├── components/   Shared UI (layout, table, modal, form field, buttons)
├── features/     meals, ingredients, suggestions, stats (API hooks, pages, forms)
├── lib/          API client, formatting, Supabase client
├── pages/        Dashboard, login, settings, not found
└── theme/        Light and dark theme provider
```

## Notes

- The Render free tier sleeps when idle, so the first request after a pause can take up to a minute.
- New recipe suggestions are also emailed to the team, but the admin site is the place to review and act on them.