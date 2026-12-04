-- Create problem_reports table
CREATE TABLE IF NOT EXISTS problem_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  contact_email TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Create indexes for faster lookups
CREATE INDEX idx_problem_reports_status ON problem_reports(status);
CREATE INDEX idx_problem_reports_created_at ON problem_reports(created_at DESC);

-- Enable Row Level Security
ALTER TABLE problem_reports ENABLE ROW LEVEL SECURITY;

-- Allow admins to view all problem reports
CREATE POLICY "Admins can view all problem reports" ON problem_reports
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Allow anyone to insert problem reports
CREATE POLICY "Anyone can submit problem reports" ON problem_reports
  FOR INSERT
  WITH CHECK (true);

-- Allow admins to update problem reports
CREATE POLICY "Admins can update problem reports" ON problem_reports
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );
