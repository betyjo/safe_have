import { requireAuth, getUserRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { VolunteerApplication } from '@/types'

export const instant = false

export default async function VolunteerOverviewPage() {
  const user = await requireAuth()
  const role = await getUserRole(user.id)
  if (role !== 'volunteer') redirect('/dashboard')

  const supabase = await createClient()

  // Fetch the user's most recent application
  const { data: application } = await supabase
    .from('volunteer_applications')
    .select('id, name, clearance_status, submission_date, created_at, skills, availability')
    .eq('email', user.email!)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const app = application as VolunteerApplication | null

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Volunteer Dashboard</h1>
      <p className="text-gray-500 text-sm mb-8">Welcome back, {user.email}</p>

      {/* Application Status Card */}
      {app ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Your Application</h2>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[app.clearance_status] ?? 'bg-gray-100 text-gray-700'}`}>
              {app.clearance_status}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Skills</p>
              <p>{Array.isArray(app.skills) ? app.skills.join(', ') : app.skills}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Availability</p>
              <p>{app.availability ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Submitted</p>
              <p>{new Date(app.submission_date ?? app.created_at).toLocaleDateString()}</p>
            </div>
          </div>
          {app.clearance_status === 'pending' && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              Your application is under review. We will contact you once your clearance is processed.
            </div>
          )}
          {app.clearance_status === 'approved' && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              Your clearance is approved! You can now browse and apply for volunteer opportunities.
            </div>
          )}
          {app.clearance_status === 'rejected' && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              Your application was not approved at this time. Please contact us if you have questions.
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#f8faf9] rounded-xl border border-dashed border-gray-300 p-8 mb-6 text-center">
          <p className="text-gray-600 mb-3">You have not submitted a volunteer application yet.</p>
          <Link href="/volunteer" className="inline-flex items-center justify-center h-10 px-5 bg-[#0d6b75] hover:bg-[#094d55] text-white text-sm font-semibold rounded-lg transition-colors">
            Apply to volunteer
          </Link>
        </div>
      )}

      {/* Quick Links */}
      <h2 className="text-base font-semibold text-gray-800 mb-3">Quick Links</h2>
      <div className="flex flex-wrap gap-3">
        <Link href="/volunteer-dashboard/applications" className="inline-flex items-center justify-center h-10 px-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors">
          My Applications
        </Link>
        <Link href="/volunteer-dashboard/opportunities" className="inline-flex items-center justify-center h-10 px-5 bg-[#0d6b75] hover:bg-[#094d55] text-white text-sm font-medium rounded-lg transition-colors">
          Browse Opportunities
        </Link>
        <Link href="/volunteer-dashboard/profile" className="inline-flex items-center justify-center h-10 px-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors">
          Edit Profile
        </Link>
      </div>
    </div>
  )
}
