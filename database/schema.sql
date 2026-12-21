-- =============================================================================
-- Career Opportunity Tracker 2.0 — Initial PostgreSQL Schema (Draft for Review)
-- =============================================================================
-- Source of truth: docs/database-design.md (Draft v0.1) & docs/technical-plan.md
--
-- IMPORTANT:
-- - This file is a local draft prepared for review before execution in Supabase.
-- - Row Level Security (RLS) is enabled on both tables, but NO access policies
--   are defined yet. Policies will be added alongside authentication and
--   server-side authorization.
-- - Open decisions from docs/database-design.md (marked in comments below)
--   should be reviewed before running this schema in production.
-- =============================================================================

-- Ensure pgcrypto is available for gen_random_uuid() on older PostgreSQL builds.
-- Supabase enables this by default in the extensions schema.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Users
-- -----------------------------------------------------------------------------
-- Stores registered user profile information.
-- Authentication credentials are managed by an external authentication provider
-- (plaintext passwords are never stored in this table).
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  -- Links to the external authentication provider's user identifier.
  -- Kept nullable until the final auth provider integration is confirmed.
  auth_provider_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 2. Opportunities
-- -----------------------------------------------------------------------------
-- Stores internship applications and freelance leads.
-- Relationship: Users (1) -> Opportunities (Many).
--
-- Note on ON DELETE behaviour:
-- Account deletion policy is listed as an open decision in
-- docs/database-design.md. No ON DELETE CASCADE is applied here yet; PostgreSQL
-- defaults to NO ACTION, which prevents accidental orphaned records until the
-- deletion policy is finalized.
CREATE TABLE public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users (id),
  type TEXT NOT NULL,
  organization_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  work_arrangement TEXT,
  source_url TEXT,
  contact_name TEXT,
  contact_email TEXT,
  deadline DATE,
  status TEXT NOT NULL DEFAULT 'Saved',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Documented opportunity types (docs/database-design.md Section 4)
  CONSTRAINT opportunities_type_check CHECK (
    type IN ('Internship', 'Freelance')
  ),

  -- Optional work arrangement values matching docs/requirements.md Section 9
  -- and the current frontend model (NULL allowed when unspecified)
  CONSTRAINT opportunities_work_arrangement_check CHECK (
    work_arrangement IS NULL
    OR work_arrangement IN ('Remote', 'Hybrid', 'On-site')
  ),

  -- Enforce that each status matches its documented opportunity type
  -- (docs/database-design.md Sections 5 & 6)
  CONSTRAINT opportunities_status_by_type_check CHECK (
    (
      type = 'Internship'
      AND status IN (
        'Saved',
        'Preparing',
        'Applied',
        'Assessment',
        'Interview',
        'Offer',
        'Rejected',
        'Withdrawn'
      )
    )
    OR (
      type = 'Freelance'
      AND status IN (
        'Saved',
        'Contacted',
        'Replied',
        'Meeting',
        'Proposal Sent',
        'Won',
        'Lost',
        'Not Pursuing'
      )
    )
  )
);

-- Index on user_id to speed up per-user queries and future RLS policy checks
CREATE INDEX idx_opportunities_user_id ON public.opportunities (user_id);

-- -----------------------------------------------------------------------------
-- 3. Automatic updated_at Timestamp Trigger
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_opportunities_set_updated_at
BEFORE UPDATE ON public.opportunities
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
-- Enabled on both tables exposed via Supabase API.
-- No policies are defined yet; with RLS enabled and zero policies, public
-- anon/authenticated API access is denied by default until policies are added.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
