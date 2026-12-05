import { redirect } from 'next/navigation'
import { requireAuth, getUserRole } from '@/lib/auth'

export const instant = false

export default async function DashboardRootPage() {
  const user = await requireAuth()
  const role = await getUserRole(user.id)

  if (role === 'caseworker') redirect('/dashboard/incoming')
  if (role === 'provider') redirect('/dashboard/services')
  if (role === 'admin') redirect('/admin')
  if (role === 'volunteer') redirect('/volunteer-dashboard')

  redirect('/dashboard/overview')
}
