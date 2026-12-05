import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { ServiceProvider } from '@/types'

export const instant = false
export const metadata: Metadata = { title: 'Find Support' }

const CATEGORIES = ['Emergency', 'Healthcare', 'Legal', 'Counselling', 'Shelter', 'Financial', 'Education', 'Employment']

const DEMO_PROVIDERS: ServiceProvider[] = [
  { id: 'd1', name: 'Crisis Response Centre', description: 'Emergency support and safe accommodation for people in immediate danger.', category: 'Emergency', location: 'City Centre', contact_info: 'Available 24/7', operating_hours: '24 hours', verification_status: 'verified', referral_available: true },
  { id: 'd2', name: 'Healing Hands Clinic', description: 'Confidential healthcare and trauma-informed medical support for survivors.', category: 'Healthcare', location: 'North District', contact_info: 'By appointment', operating_hours: 'Mon–Fri 8am–6pm', verification_status: 'verified', referral_available: true },
  { id: 'd3', name: 'Justice for All Legal Aid', description: 'Free legal advice, protection orders, and court support for survivors.', category: 'Legal', location: 'Central', contact_info: 'Walk-in or referral', operating_hours: 'Mon–Fri 9am–5pm', verification_status: 'verified', referral_available: true },
  { id: 'd4', name: 'Safe Minds Counselling', description: 'Individual and group counselling with trauma-specialist therapists.', category: 'Counselling', location: 'Various locations', contact_info: 'Referral required', operating_hours: 'Mon–Sat 8am–8pm', verification_status: 'verified', referral_available: true },
  { id: 'd5', name: 'Haven Shelter Network', description: 'Emergency and transitional safe housing for survivors and their children.', category: 'Shelter', location: 'Undisclosed for safety', contact_info: 'Contact via caseworker', operating_hours: '24 hours', verification_status: 'verified', referral_available: true },
  { id: 'd6', name: 'Rebuild Financial Aid', description: 'Emergency grants, budgeting support, and links to social benefits.', category: 'Financial', location: 'Online + in-person', contact_info: 'Open to referrals', operating_hours: 'Mon–Fri 9am–4pm', verification_status: 'verified', referral_available: false },
]

const categoryColors: Record<string, string> = {
  Emergency:   'bg-red-900/40 text-red-300 border-red-700',
  Healthcare:  'bg-blue-900/40 text-blue-300 border-blue-700',
  Legal:       'bg-purple-900/40 text-purple-300 border-purple-700',
  Counselling: 'bg-pink-900/40 text-pink-300 border-pink-700',
  Shelter:     'bg-orange-900/40 text-orange-300 border-orange-700',
  Financial:   'bg-yellow-900/40 text-yellow-300 border-yellow-700',
  Education:   'bg-green-900/40 text-green-300 border-green-700',
  Employment:  'bg-teal-900/40 text-teal-300 border-teal-700',
}

export default async function FindSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams

  const supabase = await createClient()
  const { data: dbProviders, error } = await supabase
    .from('service_providers')
    .select('id, name, description, category, location, contact_info, operating_hours, verification_status, referral_available')
    .in('verification_status', ['verified', 'approved'])

  const isDemo = error || !dbProviders || dbProviders.length === 0
  const allProviders: ServiceProvider[] = isDemo ? DEMO_PROVIDERS : (dbProviders as ServiceProvider[])
  const filtered = category
    ? allProviders.filter(p => p.category.toLowerCase() === category.toLowerCase())
    : allProviders

  return (
    <main className="flex-1 bg-[#07100C] py-16 px-4">
      <div className="max-w-6xl mx-auto">

        <div className="mb-10">
          <h1 className="text-4xl font-black text-[#E8FFF3] mb-3">Find Support</h1>
          <p className="text-[#7BC99A] text-lg">Connect with verified organisations offering confidential, professional support.</p>
        </div>

        {isDemo && (
          <div className="mb-6 bg-[#f59e0b]/10 border border-[#f59e0b]/30 rounded-xl p-4 text-sm text-[#f59e0b]">
            <strong>DEMONSTRATION DATA</strong> — These are placeholder organisations. Verified providers will appear here once confirmed.
          </div>
        )}

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          <Link
            href="/find-support"
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
              !category
                ? 'bg-[#20D879] text-[#07100C] border-[#20D879]'
                : 'border-[#1e4a30] text-[#7BC99A] hover:border-[#20D879] hover:text-[#20D879]'
            }`}
          >
            All
          </Link>
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              href={`/find-support?category=${cat}`}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                category?.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#20D879] text-[#07100C] border-[#20D879]'
                  : 'border-[#1e4a30] text-[#7BC99A] hover:border-[#20D879] hover:text-[#20D879]'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-[#4a7a5e]">
            <p className="text-lg mb-2">No services found in this category.</p>
            <Link href="/find-support" className="text-[#20D879] underline text-sm">View all services</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(p => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#1e4a30] bg-[#10291B] p-6 flex flex-col hover:border-[#20D879]/50 hover:shadow-[0_0_16px_rgba(32,216,121,0.07)] transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium border ${categoryColors[p.category] ?? 'bg-[#163522] text-[#7BC99A] border-[#1e4a30]'}`}>
                    {p.category}
                  </span>
                  {p.referral_available && (
                    <span className="text-xs text-[#20D879] font-medium">Referrals ✓</span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-[#E8FFF3] mb-2">{p.name}</h2>
                {p.description && (
                  <p className="text-[#7BC99A] text-sm mb-4 flex-1 leading-relaxed">{p.description}</p>
                )}
                <div className="space-y-1 text-sm text-[#4a7a5e] mt-auto pt-3 border-t border-[#163522]">
                  {p.location && <p>📍 {p.location}</p>}
                  {p.contact_info && <p>📞 {p.contact_info}</p>}
                  {p.operating_hours && <p>🕐 {p.operating_hours}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 rounded-2xl p-5">
          <p className="text-[#ff4d4d] font-semibold text-sm">Need help immediately?</p>
          <p className="text-[#E8FFF3]/60 text-sm mt-1">
            If you are in immediate danger, do not wait — call your local emergency services now.
            SAFEHAVEN cannot dispatch emergency assistance.
          </p>
        </div>
      </div>
    </main>
  )
}
