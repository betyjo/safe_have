import { requireRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export const instant = false

export default async function AdminOverviewPage() {
  await requireRole('admin')

  const supabase = await createClient()

  const [
    { count: pendingVolunteers },
    { count: openReports },
    { count: totalUsers },
  ] = await Promise.all([
    supabase
      .from('volunteer_applications')
      .select('id', { count: 'exact', head: true })
      .eq('clearance_status', 'pending'),
    supabase
      .from('problem_reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'open'),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true }),
  ])

  const cards = [
    {
      label: 'Pending Volunteer Applications',
      count: pendingVolunteers ?? 0,
      href: '/admin/volunteers',
      color: 'text-yellow-600',
      bg: 'bg-yellow-50 border-yellow-200',
      linkLabel: 'Review applications →',
    },
    {
      label: 'Open Problem Reports',
      count: openReports ?? 0,
      href: '/admin/problem-reports',
      color: 'text-red-600',
      bg: 'bg-red-50 border-red-200',
      linkLabel: 'View reports →',
    },
    {
      label: 'Total Users',
      count: totalUsers ?? 0,
      href: '/dashboard/users',
      color: 'text-[#0d6b75]',
      bg: 'bg-white border-gray-100',
      linkLabel: 'Manage users →',
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Overview</h1>
      <p className="text-gray-500 text-sm mb-8">Platform management and monitoring.</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {cards.map(card => (
          <div key={card.label} className={`rounded-xl border shadow-sm p-6 ${card.bg}`}>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{card.label}</p>
            <p className={`text-3xl font-bold mb-3 ${card.color}`}>{card.count}</p>
            <Link href={card.href} className="text-sm font-medium text-gray-600 hover:text-[#1e3a5f] transition-colors">
              {card.linkLabel}
            </Link>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Links</h2>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/volunteers" className="inline-flex items-center justify-center h-10 px-5 bg-[#0d6b75] hover:bg-[#094d55] text-white text-sm font-semibold rounded-lg transition-colors">
          Volunteer Applications
        </Link>
        <Link href="/admin/problem-reports" className="inline-flex items-center justify-center h-10 px-5 bg-[#1e3a5f] hover:bg-[#162d4a] text-white text-sm font-semibold rounded-lg transition-colors">
          Problem Reports
        </Link>
        <Link href="/dashboard/users" className="inline-flex items-center justify-center h-10 px-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors">
          Users
        </Link>
        <Link href="/dashboard/providers" className="inline-flex items-center justify-center h-10 px-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors">
          Providers
        </Link>
        <Link href="/dashboard/audit" className="inline-flex items-center justify-center h-10 px-5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors">
          Audit Logs
        </Link>
      </div>
    </div>
  )
}
