-- =============================================================
-- SAFEHAVEN — Migration: volunteer_applications, problem_reports,
-- volunteer_opportunities
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor)
-- =============================================================

-- -------------------------
-- volunteer_applications
-- -------------------------
CREATE TABLE IF NOT EXISTS public.volunteer_applications (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name                   text NOT NULL,
  email                  text NOT NULL,
  phone                  text,
  skills                 jsonb NOT NULL DEFAULT '[]',
  availability           text,
  background_check_consent boolean NOT NULL DEFAULT false,
  clearance_status       text NOT NULL DEFAULT 'pending'
                         CHECK (clearance_status IN ('pending', 'approved', 'rejected')),
  submission_date        timestamptz NOT NULL DEFAULT now(),
  reviewed_by            uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at            timestamptz,
  created_at             timestamptz NOT NULL DEFAULT now()
);

-- RLS: Admins can read/update all; authenticated user can read their own rows
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_full_access_volunteer_applications"
  ON public.volunteer_applications
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "anyone_can_insert_volunteer_application"
  ON public.volunteer_applications
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "user_can_read_own_volunteer_applications"
  ON public.volunteer_applications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- -------------------------
-- problem_reports
-- -------------------------
CREATE TABLE IF NOT EXISTS public.problem_reports (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  subject         text NOT NULL,
  description     text NOT NULL,
  contact_email   text,
  status          text NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  resolved_at     timestamptz,
  resolved_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

-- RLS: Admins can read/update all; anyone can insert
ALTER TABLE public.problem_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_full_access_problem_reports"
  ON public.problem_reports
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "anyone_can_insert_problem_report"
  ON public.problem_reports
  FOR INSERT
  WITH CHECK (true);

-- -------------------------
-- volunteer_opportunities
-- -------------------------
CREATE TABLE IF NOT EXISTS public.volunteer_opportunities (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title            text NOT NULL,
  description      text NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- Add optional columns separately so partial-run recovery works cleanly
ALTER TABLE public.volunteer_opportunities
  ADD COLUMN IF NOT EXISTS skills_needed jsonb NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS location      text,
  ADD COLUMN IF NOT EXISTS date_range    text,
  ADD COLUMN IF NOT EXISTS spots_available integer;

-- RLS: Anyone can read; only admins can insert/update/delete
ALTER TABLE public.volunteer_opportunities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_can_read_opportunities"
  ON public.volunteer_opportunities
  FOR SELECT
  USING (true);

CREATE POLICY "admin_can_manage_opportunities"
  ON public.volunteer_opportunities
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- -------------------------
-- Sample opportunities (optional — remove if not needed)
-- -------------------------
INSERT INTO public.volunteer_opportunities (title, description, skills_needed, location, date_range, spots_available)
VALUES
  ('Peer Support Listener',
   'Provide compassionate, non-judgmental listening support to survivors in a supervised group setting. Training provided.',
   '["Active listening", "Empathy", "Confidentiality"]',
   'Community Centre, City',
   'Flexible — ongoing',
   5),
  ('Legal Aid Assistant',
   'Support our legal aid team with document preparation, case research, and accompaniment to appointments.',
   '["Legal knowledge", "Administration", "Communication"]',
   'Legal Aid Office + remote',
   'Weekdays, 3–4 hours/week',
   2),
  ('Translation Volunteer (Amharic)',
   'Help non-English-speaking survivors access support by providing Amharic translation in sessions and for written materials.',
   '["Amharic", "English", "Confidentiality"]',
   'Remote or in-person',
   'As needed',
   3)
ON CONFLICT DO NOTHING;
