# Implementation Plan: Volunteer Management and Problem Reports

## Overview
Fix find-support page query error and implement admin volunteer management system with volunteer application page and problem report functionality.

## Project Context
- **Framework**: Next.js 16 with App Router
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth via createClient() from @/lib/supabase/server
- **Styling**: TailwindCSS
- **Build**: `npm run build`
- **Dev Server**: `npm run dev`
- **Critical Next.js 16 patterns**:
  - searchParams and params are Promises — must await them
  - Use PageProps<'/path'> type (globally available, do not import)
  - Server Actions use 'use server' directive
  - Server Components are async by default

## Implementation Steps

- [ ] 1. **Fix find-support page query error**
      
      The issue at line 43 in src\app\find-support\page.tsx is that `query` is a QueryBuilder, not a Promise. The `.eq()` method returns a QueryBuilder that must be awaited with `.then()` or destructured immediately.
      
      **Files**: `src\app\find-support\page.tsx`
      
      **Change**: Remove the intermediate `query` variable and await the query result directly in one statement:
      ```typescript
      const { data: dbProviders, error } = await supabase
        .from('service_providers')
        .select('id, name, description, category, location, contact_info, operating_hours, verification_status, referral_available')
        .eq('verification_status', 'verified')
      ```
      
      **Verify**: Run `npm run build` and confirm no TypeScript or build errors for find-support page

- [ ] 2. **Add requireRole helper to auth library**
      
      Add a helper function to src\lib\auth\index.ts that checks if the authenticated user has the required role and redirects to /dashboard if not.
      
      **Files**: `src\lib\auth\index.ts`
      
      **Implementation**:
      ```typescript
      export async function requireRole(role: AppRole) {
        const user = await requireAuth()
        const userRole = await getUserRole(user.id)
        if (userRole !== role) redirect('/dashboard')
        return user
      }
      ```
      
      **Verify**: Run `npm run build` and confirm no TypeScript errors in auth module

- [ ] 3. **Create database migrations for volunteer applications and problem reports**
      
      Since there's no supabase/migrations directory, create SQL migration files that can be run via Supabase CLI or dashboard. Create a migrations directory and add timestamped migration files.
      
      **Files**: 
      - `supabase/migrations/20250101000001_create_volunteer_applications.sql` (new directory and file)
      - `supabase/migrations/20250101000002_create_problem_reports.sql`
      
      **Migration 1 - Volunteer Applications**:
      ```sql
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

      -- Create index for faster lookups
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
      ```
      
      **Migration 2 - Problem Reports**:
      ```sql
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

      -- Create index for faster lookups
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
      ```
      
      **Verify**: Apply migrations via Supabase dashboard SQL editor or CLI (`supabase db push`), then verify tables exist by querying them in the dashboard

- [ ] 4. **Update volunteer API route to insert into database**
      
      Modify the existing POST handler in src\app\api\volunteer\route.ts to insert volunteer applications into the database instead of just logging them.
      
      **Files**: `src\app\api\volunteer\route.ts`
      
      **Changes**:
      - Import createClient from @/lib/supabase/server
      - Update volunteerSchema to include phone and background_check_consent
      - Parse skills as array (split by comma or newline)
      - Insert into volunteer_applications table with clearance_status: 'pending'
      - Handle database errors gracefully
      
      **Updated schema**:
      ```typescript
      const volunteerSchema = z.object({
        name: z.string().min(1).max(200),
        email: z.string().email(),
        phone: z.string().optional(),
        skills: z.string().min(1).max(2000),
        availability: z.string().max(500).optional(),
        background_check_consent: z.boolean(),
      })
      ```
      
      **Verify**: Run `npm run build` and test the API route by submitting a volunteer form, then check the database for the inserted record

- [ ] 5. **Update volunteer page with background check consent**
      
      Add a required background check consent checkbox to the volunteer application form.
      
      **Files**: `src\app\volunteer\page.tsx`
      
      **Changes**:
      - Add state for `backgroundCheckConsent` (boolean)
      - Add checkbox input before the submit button with clear notice
      - Include `background_check_consent` in the POST body
      - Update form validation to require consent before submit
      - Add phone field to the form (optional)
      
      **Checkbox text**: "I consent to a background check as part of the volunteer application process. This is required for roles involving vulnerable individuals."
      
      **Verify**: Run `npm run dev`, navigate to /volunteer, fill the form, and confirm submission includes background_check_consent

- [ ] 6. **Create problem report page**
      
      Create a new page for users to submit problem reports about the platform.
      
      **Files**: `src\app\report-problem\page.tsx` (new file)
      
      **Implementation**: Client component with form containing:
      - Subject (text input, required, max 200 chars)
      - Description (textarea, required, max 2000 chars)
      - Contact email (optional, for follow-up)
      - Submit button
      - Success/error states
      - POST to /api/problem-reports
      
      **Follow pattern from**: src\app\volunteer\page.tsx
      
      **Verify**: Run `npm run dev`, navigate to /report-problem, submit a report, and see success message

- [ ] 7. **Create problem reports API route**
      
      Create API route to handle problem report submissions.
      
      **Files**: `src\app\api\problem-reports\route.ts` (new file)
      
      **Implementation**:
      - Zod schema validating subject, description, contact_email (optional)
      - Get authenticated user if logged in (optional)
      - Insert into problem_reports table with status: 'open'
      - Return success/error response
      
      **Schema**:
      ```typescript
      const problemReportSchema = z.object({
        subject: z.string().min(1).max(200),
        description: z.string().min(10).max(2000),
        contact_email: z.string().email().optional().or(z.literal('')),
      })
      ```
      
      **Follow pattern from**: src\app\api\volunteer\route.ts
      
      **Verify**: Run `npm run build` and test by submitting a problem report from the UI, then check the database

- [ ] 8. **Create admin volunteer applications page**
      
      Create admin page to view and manage volunteer applications.
      
      **Files**: `src\app\(dashboard)\admin\volunteers\page.tsx` (new directory and file)
      
      **Implementation**:
      - Async Server Component
      - Call `requireRole('admin')` at the top
      - Query all volunteer_applications with joins to get reviewer names
      - Display table with: name, email, skills (array join), submission_date, clearance_status
      - Status badges: pending (yellow), approved (green), rejected (red)
      - Server Actions to approve/reject applications
      - Action buttons per row: Approve / Reject (only for pending)
      - Use revalidatePath('/admin/volunteers') after mutations
      
      **Server Actions**:
      ```typescript
      async function approveApplication(applicationId: string) {
        'use server'
        const user = await requireRole('admin')
        const supabase = await createClient()
        await supabase
          .from('volunteer_applications')
          .update({
            clearance_status: 'approved',
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', applicationId)
        revalidatePath('/admin/volunteers')
      }
      ```
      
      **Follow pattern from**: src\app\(dashboard)\users\page.tsx and src\app\(dashboard)\cases\page.tsx
      
      **Verify**: Run `npm run dev`, login as admin, navigate to /admin/volunteers, and test approve/reject actions

- [ ] 9. **Create admin problem reports page**
      
      Create admin page to view and manage problem reports.
      
      **Files**: `src\app\(dashboard)\admin\problem-reports\page.tsx` (new file in existing admin directory)
      
      **Implementation**:
      - Async Server Component
      - Call `requireRole('admin')` at the top
      - Query all problem_reports ordered by created_at DESC
      - Display table with: subject, description (truncated), status, created_at, contact_email
      - Status badges: open (red), in_progress (yellow), resolved (green)
      - Server Action to mark as resolved
      - Filter buttons at top: All / Open / In Progress / Resolved
      - Use Next.js searchParams for filter state
      
      **Server Action**:
      ```typescript
      async function resolveReport(reportId: string) {
        'use server'
        const user = await requireRole('admin')
        const supabase = await createClient()
        await supabase
          .from('problem_reports')
          .update({
            status: 'resolved',
            resolved_by: user.id,
            resolved_at: new Date().toISOString(),
          })
          .eq('id', reportId)
        revalidatePath('/admin/problem-reports')
      }
      ```
      
      **Follow pattern from**: src\app\(dashboard)\cases\page.tsx and src\app\find-support\page.tsx (for filters)
      
      **Verify**: Run `npm run dev`, login as admin, navigate to /admin/problem-reports, test status filters and resolve action

- [ ] 10. **Create or update admin dashboard overview**
      
      Add admin overview cards to the dashboard root or create dedicated admin overview page.
      
      **Files**: 
      - `src\app\(dashboard)\admin\page.tsx` (new file)
      - `src\app\(dashboard)\page.tsx` (update to redirect admin role)
      
      **Implementation for admin\page.tsx**:
      - Async Server Component
      - Call `requireRole('admin')` at the top
      - Query counts for:
        - Pending volunteer applications: `SELECT COUNT(*) FROM volunteer_applications WHERE clearance_status = 'pending'`
        - Open problem reports: `SELECT COUNT(*) FROM problem_reports WHERE status = 'open'`
      - Display cards with counts and links to respective pages
      - Add quick links to users, providers, audit logs
      
      **Update (dashboard)\page.tsx**: Add redirect for admin role to /admin instead of /dashboard/users
      
      **Follow pattern from**: src\app\(dashboard)\overview\page.tsx
      
      **Verify**: Run `npm run dev`, login as admin, navigate to /admin or /dashboard, see counts and links

- [ ] 11. **Update dashboard layout navigation for admin role**
      
      Add volunteer applications and problem reports links to admin navigation in dashboard layout.
      
      **Files**: `src\app\(dashboard)\layout.tsx`
      
      **Changes**: Update the NAV.admin array to include:
      ```typescript
      admin: [
        { href: '/dashboard', label: 'Overview' },
        { href: '/dashboard/users', label: 'Users' },
        { href: '/dashboard/providers', label: 'Providers' },
        { href: '/admin/volunteers', label: 'Volunteer Applications' },
        { href: '/admin/problem-reports', label: 'Problem Reports' },
        { href: '/dashboard/audit', label: 'Audit Logs' },
      ],
      ```
      
      **Verify**: Run `npm run dev`, login as admin, check sidebar shows new links

- [ ] 12. **Update public navbar with volunteer and report-problem links**
      
      Add Volunteer and Report Problem links to the public navigation bar.
      
      **Files**: `src\components\layout\Navbar.tsx`
      
      **Changes**: Update the navLinks array to include:
      ```typescript
      const navLinks = [
        { href: '/', label: 'Home' },
        { href: '/find-support', label: 'Find Support' },
        { href: '/volunteer', label: 'Volunteer' },
        { href: '/report-problem', label: 'Report Problem' },
        { href: '/how-it-works', label: 'How It Works' },
        { href: '/about', label: 'About' },
      ]
      ```
      
      **Verify**: Run `npm run dev`, check public navbar shows Volunteer and Report Problem links in correct order

- [ ] 13. **Add TypeScript types for new tables**
      
      Add TypeScript interfaces for volunteer applications and problem reports to the types file.
      
      **Files**: `src\types\index.ts`
      
      **Additions**:
      ```typescript
      export type ClearanceStatus = 'pending' | 'approved' | 'rejected'
      export type ProblemReportStatus = 'open' | 'in_progress' | 'resolved'

      export interface VolunteerApplication {
        id: string
        user_id: string | null
        name: string
        email: string
        phone: string | null
        skills: string[]
        availability: string | null
        background_check_consent: boolean
        clearance_status: ClearanceStatus
        submission_date: string
        reviewed_by: string | null
        reviewed_at: string | null
        created_at: string
      }

      export interface ProblemReport {
        id: string
        user_id: string | null
        subject: string
        description: string
        contact_email: string | null
        status: ProblemReportStatus
        created_at: string
        resolved_at: string | null
        resolved_by: string | null
      }
      ```
      
      **Verify**: Run `npm run build` and confirm no TypeScript errors

## Verification

After completing all steps:

1. **Build verification**: Run `npm run build` — should complete with no errors
2. **Find support page**: Navigate to /find-support, verify no console errors, services load correctly
3. **Volunteer flow**: 
   - Navigate to /volunteer
   - Fill out form with background check consent
   - Submit and see success message
   - Login as admin, go to /admin/volunteers
   - See application and test approve/reject
4. **Problem report flow**:
   - Navigate to /report-problem
   - Submit a problem report
   - Login as admin, go to /admin/problem-reports
   - See report and test status changes
5. **Admin dashboard**: 
   - Login as admin
   - Verify redirect to /admin
   - Check counts for pending applications and open reports
   - Verify all navigation links work
6. **Database verification**: Check Supabase dashboard to confirm:
   - volunteer_applications table exists with correct schema
   - problem_reports table exists with correct schema
   - RLS policies are active
   - Sample data appears correctly

## Notes

- All pages follow existing patterns in the codebase
- Server Actions are used for mutations following Next.js 16 conventions
- Authentication checks are performed on every admin route
- RLS policies ensure data security at database level
- Forms include appropriate validation and error handling
- UI matches existing design system (colors, spacing, components)
