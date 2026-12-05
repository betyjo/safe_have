import { requireRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { VolunteerApplication } from '@/types'

export const instant = false

const CLEARANCE_BADGE: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
}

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

async function rejectApplication(applicationId: string) {
  'use server'
  const user = await requireRole('admin')
  const supabase = await createClient()
  await supabase
    .from('volunteer_applications')
    .update({
      clearance_status: 'rejected',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', applicationId)
  revalidatePath('/admin/volunteers')
}

export default async function AdminVolunteersPage() {
  await requireRole('admin')

  const supabase = await createClient()
  const { data: applications, error } = await supabase
    .from('volunteer_applications')
    .select('id, name, email, phone, skills, availability, background_check_consent, clearance_status, submission_date, created_at')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Volunteer Applications</h1>
      <p className="text-gray-500 text-sm mb-6">Review submitted applications and approve or reject clearance.</p>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">Could not load applications.</div>
      )}

      {!error && (!applications || applications.length === 0) ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-1">No applications yet.</p>
          <p className="text-sm">Applications submitted via the volunteer form will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f8faf9] border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Email</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Skills</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Submitted</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Clearance</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(applications as VolunteerApplication[]).map(app => (
                <tr key={app.id}>
                  <td className="px-5 py-3 text-gray-800 font-medium">{app.name}</td>
                  <td className="px-5 py-3 text-gray-600">{app.email}</td>
                  <td className="px-5 py-3 text-gray-600 max-w-xs">
                    <span className="truncate block" title={Array.isArray(app.skills) ? app.skills.join(', ') : app.skills}>
                      {Array.isArray(app.skills) ? app.skills.join(', ') : app.skills}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(app.submission_date ?? app.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${CLEARANCE_BADGE[app.clearance_status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {app.clearance_status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {app.clearance_status === 'pending' && (
                      <div className="flex gap-2">
                        <form action={approveApplication.bind(null, app.id)}>
                          <button type="submit" className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors">
                            Approve
                          </button>
                        </form>
                        <form action={rejectApplication.bind(null, app.id)}>
                          <button type="submit" className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors">
                            Reject
                          </button>
                        </form>
                      </div>
                    )}
                    {app.clearance_status !== 'pending' && (
                      <span className="text-xs text-gray-400">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
