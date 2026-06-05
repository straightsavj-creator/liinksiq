-- ─────────────────────────────────────────────────────────
-- Migration 002 — Plan feature fields
-- Run this in your Supabase SQL editor or via CLI:
--   supabase db push
-- ─────────────────────────────────────────────────────────

-- profiles: new plan-level settings
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS branding_enabled     BOOLEAN   DEFAULT true,
  ADD COLUMN IF NOT EXISTS custom_domain        TEXT,
  ADD COLUMN IF NOT EXISTS custom_domain_status TEXT      DEFAULT 'not_connected',
  ADD COLUMN IF NOT EXISTS meta_pixel_id        TEXT,
  ADD COLUMN IF NOT EXISTS tiktok_pixel_id      TEXT,
  ADD COLUMN IF NOT EXISTS google_analytics_id  TEXT,
  ADD COLUMN IF NOT EXISTS snapchat_pixel_id    TEXT;

-- bio_pages: per-page feature toggles
ALTER TABLE bio_pages
  ADD COLUMN IF NOT EXISTS show_branding    BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS featured_enabled BOOLEAN DEFAULT true;

-- links: scheduling support
ALTER TABLE links
  ADD COLUMN IF NOT EXISTS schedule_enabled BOOLEAN   DEFAULT false,
  ADD COLUMN IF NOT EXISTS start_at         TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS end_at           TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS click_count      INTEGER   DEFAULT 0;

-- A/B tests table (Pro feature)
CREATE TABLE IF NOT EXISTS ab_tests (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  bio_page_id  UUID        REFERENCES bio_pages(id)  ON DELETE CASCADE,
  name         TEXT        NOT NULL,
  variant_a    TEXT        NOT NULL DEFAULT '',
  variant_b    TEXT        NOT NULL DEFAULT '',
  status       TEXT        DEFAULT 'draft',   -- draft | running | paused | finished
  results      JSONB,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE ab_tests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own ab_tests" ON ab_tests;
CREATE POLICY "Users manage own ab_tests"
  ON ab_tests FOR ALL USING (auth.uid() = user_id);
