-- Create volunteer_applications table
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  availability TEXT,
  background_check_consent BOOLEAN NOT NULL DEFAULT false,
  clearance_status TEXT NOT NULL DEFAULT 'pending' CHECK (clearance_status IN ('pending', 'approved', 'rejected')),
  submission_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for faster lookups
CREATE INDEX idx_volunteer_applications_clearance_status ON volunteer_applications(clearance_status);
CREATE INDEX idx_volunteer_applications_submission_date ON volunteer_applications(submission_date DESC);

-- Enable Row Level Security
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;

-- Allow admins to view all applications
CREATE POLICY "Admins can view all volunteer applications" ON volunteer_applications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Allow anyone to insert (public volunteer form)
CREATE POLICY "Anyone can submit volunteer applications" ON volunteer_applications
  FOR INSERT
  WITH CHECK (true);

-- Allow admins to update applications
CREATE POLICY "Admins can update volunteer applications" ON volunteer_applications
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );
