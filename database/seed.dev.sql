-- =============================================================================
-- DEV ONLY — do not run in production.
-- =============================================================================
-- Career Opportunity Tracker 2.0 — Development Seed Data
-- Run manually in the Supabase SQL Editor after running database/schema.sql.
-- Uses fixed UUIDs and ON CONFLICT DO NOTHING so re-running is safe.
-- =============================================================================

-- 1. Development user (matches web/src/lib/dev-user.ts)
INSERT INTO public.users (id, email, full_name)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'dev@example.com',
  'Dev User'
)
ON CONFLICT DO NOTHING;

-- 2. Sample opportunities (3 Internships + 2 Freelance)
-- Every NOT NULL column is populated: id, user_id, type, organization_name,
-- title, status. (created_at and updated_at default to now().)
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
VALUES
  -- Internship 1 (with deadline)
  (
    '11111111-1111-1111-1111-111111111101',
    '00000000-0000-0000-0000-000000000001',
    'Internship',
    'Northwind Labs',
    'Frontend Engineering Intern',
    'Work with the web team on accessible React and TypeScript interfaces.',
    'Remote',
    'Remote',
    'https://example.com/jobs/northwind-frontend-intern',
    'Alex Rivera',
    'alex.rivera@example.com',
    '2027-01-31',
    'Applied',
    'Submitted portfolio link and updated CV.'
  ),
  -- Internship 2 (with deadline)
  (
    '11111111-1111-1111-1111-111111111102',
    '00000000-0000-0000-0000-000000000001',
    'Internship',
    'Bluepeak Robotics',
    'Software Developer Intern',
    'Help build internal telemetry dashboards for test engineers.',
    'Austin, TX',
    'Hybrid',
    'https://example.com/jobs/bluepeak-software-intern',
    'Jordan Lee',
    'jordan.lee@example.com',
    '2027-02-15',
    'Interview',
    'Technical screen scheduled for next week.'
  ),
  -- Internship 3 (no deadline)
  (
    '11111111-1111-1111-1111-111111111103',
    '00000000-0000-0000-0000-000000000001',
    'Internship',
    'Harborlight Media',
    'Product Design Intern',
    'Assist product designers with component libraries and usability testing.',
    'Seattle, WA',
    'On-site',
    'https://example.com/jobs/harborlight-design-intern',
    NULL,
    NULL,
    NULL,
    'Saved',
    'Review team case studies before applying.'
  ),
  -- Freelance 1 (with deadline)
  (
    '11111111-1111-1111-1111-111111111104',
    '00000000-0000-0000-0000-000000000001',
    'Freelance',
    'Mapleleaf Bakery Co.',
    'Landing Page Redesign',
    'Redesign the seasonal catering landing page to improve mobile conversions.',
    'Remote',
    'Remote',
    'https://example.com/leads/mapleleaf-bakery',
    'Samira Patel',
    'samira.patel@example.com',
    '2027-01-20',
    'Proposal Sent',
    'Sent fixed-scope quote with two-week timeline.'
  ),
  -- Freelance 2 (no deadline)
  (
    '11111111-1111-1111-1111-111111111105',
    '00000000-0000-0000-0000-000000000001',
    'Freelance',
    'Summit Trail Outfitters',
    'Storefront Performance Audit',
    'Audit Core Web Vitals and optimize images across key product pages.',
    'Remote',
    'Remote',
    'https://example.com/leads/summit-trail-outfitters',
    'Chris Morgan',
    'chris.morgan@example.com',
    NULL,
    'Contacted',
    'Follow up if no reply within five business days.'
  )
ON CONFLICT DO NOTHING;

-- =============================================================================
-- CLEANUP (uncomment and run manually to remove this dev seed data)
-- Delete opportunities first because user_id references public.users(id)
-- without ON DELETE CASCADE.
-- =============================================================================
-- DELETE FROM public.opportunities
-- WHERE user_id = '00000000-0000-0000-0000-000000000001'
--   AND id IN (
--     '11111111-1111-1111-1111-111111111101',
--     '11111111-1111-1111-1111-111111111102',
--     '11111111-1111-1111-1111-111111111103',
--     '11111111-1111-1111-1111-111111111104',
--     '11111111-1111-1111-1111-111111111105'
--   );
--
-- DELETE FROM public.users
-- WHERE id = '00000000-0000-0000-0000-000000000001';
