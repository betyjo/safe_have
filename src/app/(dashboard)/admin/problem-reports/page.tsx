import { requireRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import type { ProblemReport } from '@/types'

export const instant = false

const STATUS_BADGE: Record<string, string> = {
  open: 'bg-red-100 text-red-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
}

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

async function markInProgress(reportId: string) {
  'use server'
  await requireRole('admin')
  const supabase = await createClient()
  await supabase
    .from('problem_reports')
    .update({ status: 'in_progress' })
    .eq('id', reportId)
  revalidatePath('/admin/problem-reports')
}

export default async function AdminProblemReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  await requireRole('admin')

  const { status } = await searchParams

  const supabase = await createClient()
  const validStatus = status && ['open', 'in_progress', 'resolved'].includes(status) ? status : null

  const baseQuery = supabase
    .from('problem_reports')
    .select('id, subject, description, contact_email, status, created_at, resolved_at')
    .order('created_at', { ascending: false })

  const { data: reports, error } = await (validStatus ? baseQuery.eq('status', validStatus) : baseQuery)

  const filters = [
    { label: 'All', value: '' },
    { label: 'Open', value: 'open' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Problem Reports</h1>
      <p className="text-gray-500 text-sm mb-6">Review and manage problem reports submitted by users.</p>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {filters.map(f => (
          <Link
            key={f.value}
            href={f.value ? `/admin/problem-reports?status=${f.value}` : '/admin/problem-reports'}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              (status ?? '') === f.value
                ? 'bg-[#1e3a5f] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">Could not load problem reports.</div>
      )}

      {!error && (!reports || reports.length === 0) ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-1">No reports found.</p>
          <p className="text-sm">Problem reports submitted via the report form will appear here.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#f8faf9] border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Subject</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Description</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Contact</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Submitted</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(reports as ProblemReport[]).map(report => (
                <tr key={report.id}>
                  <td className="px-5 py-3 text-gray-800 font-medium max-w-xs">
                    <span className="truncate block" title={report.subject}>{report.subject}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 max-w-sm">
                    <span className="truncate block" title={report.description}>
                      {report.description.length > 80 ? report.description.slice(0, 80) + '…' : report.description}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{report.contact_email ?? '—'}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[report.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {report.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(report.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-2">
                      {report.status === 'open' && (
                        <form action={markInProgress.bind(null, report.id)}>
                          <button type="submit" className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap">
                            In Progress
                          </button>
                        </form>
                      )}
                      {report.status !== 'resolved' && (
                        <form action={resolveReport.bind(null, report.id)}>
                          <button type="submit" className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors">
                            Resolve
                          </button>
                        </form>
                      )}
                      {report.status === 'resolved' && (
                        <span className="text-xs text-gray-400">Resolved</span>
                      )}
                    </div>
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
