# Supabase Setup Guide

## 1. Create a Supabase project

1. Go to https://app.supabase.com
2. Click **New project**
3. Choose a name (e.g. `linkiq`), strong password, nearest region
4. Wait ~2 minutes for provisioning

## 2. Run the database schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Paste the contents of `supabase/migrations/001_initial.sql`
3. Click **Run** — all tables, RLS policies, and triggers will be created

## 3. Configure environment variables

1. Copy `.env.local.example` → `.env.local`
2. In Supabase dashboard → **Settings → API**
3. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
4. Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 4. Enable email auth

1. Supabase dashboard → **Authentication → Providers**
2. **Email** is enabled by default
3. For development, disable **Confirm email** so signups work instantly
   - Authentication → Settings → **Email** → toggle off "Confirm email"

## 5. (Optional) Enable Google OAuth

1. Authentication → Providers → **Google**
2. Create a Google OAuth app at https://console.cloud.google.com
3. Add your Client ID + Secret to Supabase
4. Add `http://localhost:3000/auth/callback` as an authorized redirect URI

## 6. Restart the dev server

```bash
npm run dev
```

The app will now use real Supabase auth. Sign up creates a row in `auth.users`
and the trigger auto-creates a matching `profiles` row.

## Database tables

| Table | Description |
|---|---|
| `profiles` | User accounts (name, username, plan) |
| `bio_pages` | The link-in-bio page data (theme, bio, featured CTA) |
| `links` | Individual links for each bio page |
| `analytics_events` | Page views + link clicks |
| `leads` | Emails captured via the email form |
| `subscriptions` | Stripe subscription mirror (Phase 5) |
