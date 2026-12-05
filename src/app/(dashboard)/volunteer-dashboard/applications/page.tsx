import { requireAuth, getUserRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { VolunteerApplication } from '@/types'

export const instant = false

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

export default async function VolunteerApplicationsPage() {
  const user = await requireAuth()
  const role = await getUserRole(user.id)
  if (role !== 'volunteer') redirect('/dashboard')

  const supabase = await createClient()
  const { data: applications, error } = await supabase
    .from('volunteer_applications')
    .select('id, name, email, skills, availability, background_check_consent, clearance_status, submission_date, created_at, reviewed_at')
    .eq('email', user.email!)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">My Applications</h1>
          <p className="text-gray-500 text-sm">Track the status of your volunteer applications.</p>
        </div>
        <Link
          href="/volunteer"
          className="inline-flex items-center justify-center h-10 px-4 bg-[#0d6b75] hover:bg-[#094d55] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          + New Application
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
          Could not load applications. Please try again.
        </div>
      )}

      {!error && (!applications || applications.length === 0) ? (
        <div className="text-center py-16 bg-[#f8faf9] rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-600 mb-3">No applications yet.</p>
          <Link href="/volunteer" className="text-[#0d6b75] underline text-sm">
            Submit your first application →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {(applications as VolunteerApplication[]).map(app => (
            <div key={app.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{app.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Submitted {new Date(app.submission_date ?? app.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_BADGE[app.clearance_status] ?? 'bg-gray-100 text-gray-700'}`}>
                  {app.clearance_status}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm text-gray-600">
                <div>
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Skills</span>
                  <p className="mt-0.5">{Array.isArray(app.skills) ? app.skills.join(', ') : app.skills}</p>
                </div>
                {app.availability && (
                  <div>
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Availability</span>
                    <p className="mt-0.5">{app.availability}</p>
                  </div>
                )}
              </div>
              {app.clearance_status === 'pending' && (
                <p className="mt-3 text-xs text-yellow-700 bg-yellow-50 rounded-lg px-3 py-2">
                  Under review — we will notify you once a decision has been made.
                </p>
              )}
              {app.clearance_status === 'approved' && (
                <p className="mt-3 text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">
                  Approved{app.reviewed_at ? ` on ${new Date(app.reviewed_at).toLocaleDateString()}` : ''} — you can now browse volunteer opportunities.
                </p>
              )}
              {app.clearance_status === 'rejected' && (
                <p className="mt-3 text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">
                  Not approved{app.reviewed_at ? ` on ${new Date(app.reviewed_at).toLocaleDateString()}` : ''}. Contact us if you have questions.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
