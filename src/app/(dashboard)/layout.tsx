import Link from 'next/link'
import { requireAuth, getUserRole } from '@/lib/auth'
import type { AppRole } from '@/types'

export const instant = false

const NAV: Record<AppRole, { href: string; label: string }[]> = {
  survivor: [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/reports', label: 'My Reports' },
    { href: '/dashboard/request-support', label: 'Request Support' },
    { href: '/dashboard/settings', label: 'Settings' },
  ],
  caseworker: [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/incoming', label: 'Incoming Reports' },
    { href: '/dashboard/cases', label: 'Cases' },
    { href: '/dashboard/referrals', label: 'Referrals' },
  ],
  provider: [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/services', label: 'My Services' },
    { href: '/dashboard/referrals', label: 'Referrals' },
  ],
  volunteer: [
    { href: '/volunteer-dashboard', label: 'Overview' },
    { href: '/volunteer-dashboard/opportunities', label: 'Opportunities' },
    { href: '/volunteer-dashboard/applications', label: 'My Applications' },
    { href: '/volunteer-dashboard/profile', label: 'My Profile' },
  ],
  admin: [
    { href: '/admin', label: 'Overview' },
    { href: '/dashboard/users', label: 'Users' },
    { href: '/dashboard/providers', label: 'Providers' },
    { href: '/admin/volunteers', label: 'Volunteer Applications' },
    { href: '/admin/problem-reports', label: 'Problem Reports' },
    { href: '/dashboard/audit', label: 'Audit Logs' },
  ],
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth()
  const role = await getUserRole(user.id)
  const navLinks = role ? NAV[role] : [{ href: '/dashboard', label: 'Overview' }]

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07100C]">
      {/* Sidebar */}
      <aside className="w-full md:w-60 bg-[#10291B] border-b md:border-b-0 md:border-r border-[#1e4a30] py-6 px-4 flex-shrink-0">
        <div className="mb-6 hidden md:block">
          <p className="text-xs font-medium text-[#4a7a5e] uppercase tracking-widest mb-1">Signed in as</p>
          <p className="text-sm font-semibold text-[#E8FFF3] truncate">{user.email}</p>
          {role && <p className="text-xs text-[#20D879] font-medium mt-0.5 capitalize">{role}</p>}
        </div>
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}
              className="flex-shrink-0 px-3 py-2 rounded-lg text-sm font-medium text-[#7BC99A] hover:bg-[#163522] hover:text-[#20D879] transition-colors whitespace-nowrap">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 hidden md:block pt-4 border-t border-[#1e4a30]">
          <form action="/logout" method="POST">
            <button type="submit" className="text-sm text-[#4a7a5e] hover:text-[#ff4d4d] transition-colors">Sign out</button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-8 overflow-auto bg-[#07100C]">
        {children}
      </main>
    </div>
  )
}
