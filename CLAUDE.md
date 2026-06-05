# LinkIQ — Project Rules & Architecture

## App overview
LinkIQ is an AI-powered link-in-bio SaaS. Creators build a smart bio page that tracks analytics, captures leads, and uses AI to improve conversion.

## Tech stack
- **Framework**: Next.js 16 (App Router), React 19
- **Language**: TypeScript (strict)
- **Styles**: Tailwind v4 + CSS variables in `globals.css`
- **Auth/DB**: Supabase (Phase 3)
- **Payments**: Stripe (Phase 5)
- **AI**: Google Gemini Flash or OpenAI (Phase 4) — mock fallbacks always included
- **Deployment**: Vercel

## Routes
| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/signup` | Signup |
| `/pricing` | Pricing page |
| `/dashboard` | Dashboard home |
| `/dashboard/builder` | Bio page builder |
| `/dashboard/analytics` | Analytics |
| `/dashboard/leads` | Leads manager |
| `/dashboard/ai` | AI assistant |
| `/dashboard/settings` | Account settings |
| `/u/[username]` | Public bio page |

## Design system (CSS variables)
All design tokens live in `src/app/globals.css`. Never hardcode colors — use variables:
- `--bg`, `--bg-2`, `--panel`, `--panel-2` — backgrounds
- `--glass`, `--glass-2` — glassmorphism fills
- `--hair`, `--hair-2` — borders
- `--tx`, `--tx-2`, `--tx-3`, `--tx-4` — text hierarchy
- `--blue`, `--blue-2` — primary accent
- `--green`, `--green-dim` — success/growth
- `--red`, `--amber` — danger/warning
- `--font-head` (Space Grotesk), `--font-body` (Manrope), `--font-mono` (Space Mono)

## Shared utility classes (from globals.css)
- `.glass` — glassmorphism card
- `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-quiet`, `.btn-sm`, `.btn-lg`
- `.chip` — pill/badge component
- `.input` — form input
- `.toggle` — on/off toggle
- `.row`, `.col`, `.spread`, `.center` — layout flex helpers
- `.eyebrow` — uppercase mono label
- `.muted`, `.dim` — text opacity helpers
- `.lift` — hover lift effect on cards
- `.mono` — monospace text
- `.avatar` — gradient avatar circle

## Shared components
- `src/components/Icon.tsx` — SVG icon system (use `<Icon name="..." size={N} />`)
- `src/components/Logo.tsx` — brand mark
- `src/components/Sparkline.tsx` — mini sparkline chart
- `src/components/StatCard.tsx` — metric card with optional sparkline
- `src/components/SectionCard.tsx` — glass card with title + optional action

## Architecture decisions
- Dashboard uses a persistent layout (`dashboard/layout.tsx`) with sidebar + topbar
- Public bio pages (`/u/[username]`) are static-first, server components
- All interactive pages are `"use client"` components
- Mock data used throughout Phase 1–2; Supabase replaces in Phase 3
- AI features use mock replies in Phase 1; real AI in Phase 4
- Stripe billing structure set up in Phase 5

## Coding rules
- No TypeScript errors allowed — run `npm run build` to check
- No hardcoded colors — always use CSS variables
- No unnecessary comments — only comment non-obvious WHY
- Prefer inline styles for component-specific styles (matches design system approach)
- Use Tailwind sparingly — mainly for layout when CSS variables don't cover it
- All `"use client"` pages at the top of the file, before imports

## Phase plan
| Phase | Status | Description |
|---|---|---|
| 1 | ✅ Done | Next.js scaffold, landing page, dashboard shell, all routes |
| 2 | Next | Bio builder live preview polish, public bio page |
| 3 | Pending | Supabase auth + database |
| 4 | Pending | Real analytics events, leads persistence, AI API |
| 5 | Pending | Stripe billing |

## Environment variables needed (add to .env.local)
```
# Supabase (Phase 3)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# AI (Phase 4)
GEMINI_API_KEY=
# or
OPENAI_API_KEY=

# Stripe (Phase 5)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```
