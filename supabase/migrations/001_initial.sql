-- ============================================================
-- LinkIQ — Initial database schema
-- Run this in your Supabase SQL editor after creating a project
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for fuzzy search on leads

-- ============================================================
-- PROFILES
-- One row per user, created automatically on auth.users insert
-- ============================================================
create table public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  email       text,
  full_name   text,
  avatar_url  text,
  username    text unique,                     -- their linkiq.co/username
  plan        text not null default 'free',    -- free | creator | pro
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- RLS: users can only read/write their own profile
alter table public.profiles enable row level security;
create policy "Users can view own profile"   on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- BIO_PAGES
-- Each user has one active bio page (can extend to multiple)
-- ============================================================
create table public.bio_pages (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.profiles on delete cascade not null,
  username      text unique not null,           -- the /u/[username] slug
  name          text not null default '',
  handle        text not null default '',
  role          text not null default '',
  bio           text not null default '',
  stats         jsonb not null default '[]',    -- [{value, label}]
  theme         jsonb not null default '{}',    -- {bg, card, text, accent, accent2, avatar, preset}
  socials       jsonb not null default '[]',    -- [{platform, url}]
  featured      jsonb not null default '{}',    -- {emoji, title, sub, url}
  product       jsonb,                          -- null | {title, price, sub, tag, url}
  email_capture boolean not null default true,
  published     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.bio_pages enable row level security;
-- Owner can do everything
create policy "Owner full access" on public.bio_pages for all using (auth.uid() = user_id);
-- Anyone can read published pages (for /u/[username])
create policy "Public can view published" on public.bio_pages for select using (published = true);

-- ============================================================
-- LINKS
-- Ordered list of links for a bio page
-- ============================================================
create table public.links (
  id          uuid primary key default uuid_generate_v4(),
  page_id     uuid references public.bio_pages on delete cascade not null,
  user_id     uuid references public.profiles on delete cascade not null,
  title       text not null,
  sub         text,
  url         text not null default '',
  icon        text not null default 'link',
  position    integer not null default 0,       -- display order
  active      boolean not null default true,
  hot         boolean not null default false,   -- featured/pinned
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index links_page_position on public.links (page_id, position);

alter table public.links enable row level security;
create policy "Owner full access" on public.links for all using (auth.uid() = user_id);
create policy "Public can view active links" on public.links for select
  using (active = true and exists (
    select 1 from public.bio_pages bp where bp.id = page_id and bp.published = true
  ));

-- ============================================================
-- ANALYTICS_EVENTS
-- Page views + link clicks for the public bio page
-- ============================================================
create table public.analytics_events (
  id          bigserial primary key,
  page_id     uuid references public.bio_pages on delete cascade not null,
  user_id     uuid references public.profiles on delete cascade not null,
  type        text not null,                    -- 'page_view' | 'link_click'
  link_id     uuid references public.links on delete set null,
  source      text,                             -- utm_source or referrer
  device      text,                             -- 'mobile' | 'desktop' | 'tablet'
  country     text,                             -- from CF-IPCountry header
  created_at  timestamptz not null default now()
);

create index analytics_page_time on public.analytics_events (page_id, created_at desc);
create index analytics_user_time  on public.analytics_events (user_id,  created_at desc);

alter table public.analytics_events enable row level security;
-- Only owner can read their analytics; public can insert events (for tracking)
create policy "Owner can read analytics"  on public.analytics_events for select using (auth.uid() = user_id);
create policy "Anyone can insert events"  on public.analytics_events for insert with check (true);

-- ============================================================
-- LEADS
-- Emails captured through the bio page email form
-- ============================================================
create table public.leads (
  id          uuid primary key default uuid_generate_v4(),
  page_id     uuid references public.bio_pages on delete cascade not null,
  user_id     uuid references public.profiles on delete cascade not null,
  email       text not null,
  name        text,
  source_link text,                             -- which link brought them
  referrer    text,
  created_at  timestamptz not null default now(),
  unique (page_id, email)                       -- no duplicate leads per page
);

create index leads_user_time on public.leads (user_id, created_at desc);

alter table public.leads enable row level security;
create policy "Owner can read leads"   on public.leads for select using (auth.uid() = user_id);
create policy "Anyone can submit lead" on public.leads for insert with check (true);

-- ============================================================
-- SUBSCRIPTIONS
-- Stripe subscription mirror (populated by webhook in Phase 5)
-- ============================================================
create table public.subscriptions (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid references public.profiles on delete cascade not null unique,
  stripe_customer_id  text,
  stripe_sub_id       text,
  plan                text not null default 'free',   -- free | creator | pro
  status              text not null default 'active', -- active | canceled | past_due
  current_period_end  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
create policy "Owner can read subscription" on public.subscriptions for select using (auth.uid() = user_id);

-- ============================================================
-- HELPERS: updated_at trigger
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at before update on public.profiles    for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.bio_pages   for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.links       for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();
