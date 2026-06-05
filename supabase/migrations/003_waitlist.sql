-- ─────────────────────────────────────────────────────────
-- Migration 003 — Waitlist / Early Access
-- ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS waitlist (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  email      TEXT        UNIQUE NOT NULL,
  name       TEXT,
  referrer   TEXT,        -- utm_source or referring page
  position   INTEGER,     -- queue position (set by trigger or manually)
  notified   BOOLEAN     DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Public insert (no auth required) — only allow insert, not read/update/delete
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can join waitlist" ON waitlist;
CREATE POLICY "Anyone can join waitlist"
  ON waitlist FOR INSERT WITH CHECK (true);

-- Service role can read all (for admin dashboard)
-- This is the default behavior for service role, no policy needed.

-- Auto-assign position on insert
CREATE OR REPLACE FUNCTION assign_waitlist_position()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  SELECT COALESCE(MAX(position), 0) + 1 INTO NEW.position FROM waitlist;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS waitlist_position ON waitlist;
CREATE TRIGGER waitlist_position
  BEFORE INSERT ON waitlist
  FOR EACH ROW EXECUTE FUNCTION assign_waitlist_position();
