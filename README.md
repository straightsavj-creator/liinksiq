# LinkIQ — AI-powered link-in-bio

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Routes to test

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Login (mock auth, redirects to dashboard) |
| `/signup` | Signup (mock auth, redirects to dashboard) |
| `/pricing` | Pricing page |
| `/dashboard` | Dashboard home |
| `/dashboard/builder` | Bio page builder with live preview |
| `/dashboard/analytics` | Analytics charts |
| `/dashboard/leads` | Leads table with CSV export |
| `/dashboard/ai` | AI assistant chat |
| `/dashboard/settings` | Account settings |
| `/u/mayacreates` | Public bio page (live example) |

## Environment variables — create `.env.local`

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run lint    # lint
```

## Phase status

| Phase | Status | Description |
|---|---|---|
| 1 | Done | Next.js 16 scaffold, landing page, dashboard shell, all routes |
| 2 | Next | Bio builder polish, public bio page |
| 3 | Pending | Supabase auth + database |
| 4 | Pending | Real analytics, leads persistence, AI API |
| 5 | Pending | Stripe billing |
