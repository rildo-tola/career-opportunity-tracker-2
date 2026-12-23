-- =============================================================================
-- Career Opportunity Tracker 2.0 — DEV-ONLY Other User Ownership Test Seed
-- =============================================================================
-- PURPOSE:
--   Creates a second fake user and one opportunity owned by that user so you
--   can verify that the dev user (00000000-0000-0000-0000-000000000001) CANNOT
--   view another user's record at:
--     /db-opportunities/00000000-0000-0000-0000-0000000000a1
--
-- IMPORTANT:
--   - DEV-ONLY. For manual review and execution in Supabase SQL Editor.
--   - Safe to re-run (uses ON CONFLICT DO NOTHING).
--   - Do NOT run in production.
-- =============================================================================

INSERT INTO public.users (id, email, full_name)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'other@example.com',
  'Other Dev User'
)
ON CONFLICT DO NOTHING;

INSERT INTO public.opportunities (
  id,
  user_id,
  type,
  organization_name,
  title,
  description,
  location,
  work_arrangement,
  source_url,
  contact_name,
  contact_email,
  deadline,
  status,
  notes
)
VALUES (
  '00000000-0000-0000-0000-0000000000a1',
  '00000000-0000-0000-0000-000000000002',
  'Internship',
  'Private Test Org',
  'Other User Secret Internship',
  'Ownership test record belonging to another user.',
  'Amsterdam, NL',
  'Remote',
  'https://example.com/private-test-role',
  'Test Recruiter',
  'recruiter@example.com',
  '2027-03-01',
  'Saved',
  'If the dev user can read this row, ownership scoping is broken.'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- CLEANUP (run manually when finished testing)
-- =============================================================================
-- DELETE FROM public.opportunities
-- WHERE id = '00000000-0000-0000-0000-0000000000a1'
--   AND user_id = '00000000-0000-0000-0000-000000000002';
--
-- DELETE FROM public.users
-- WHERE id = '00000000-0000-0000-0000-000000000002';
