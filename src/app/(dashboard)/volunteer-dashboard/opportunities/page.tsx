import { requireAuth, getUserRole } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const instant = false

interface VolunteerOpportunity {
  id: string
  title: string
  description: string
  skills_needed: string[]
  location: string | null
  date_range: string | null
  spots_available: number | null
  created_at: string
}

// Demo opportunities shown when no DB data exists
const DEMO_OPPORTUNITIES: VolunteerOpportunity[] = [
  {
    id: 'demo-1',
    title: 'Peer Support Listener',
    description: 'Provide compassionate, non-judgmental listening support to survivors in a supervised group setting. Training provided.',
    skills_needed: ['Active listening', 'Empathy', 'Confidentiality'],
    location: 'Community Centre, City',
    date_range: 'Flexible — ongoing',
    spots_available: 5,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    title: 'Legal Aid Assistant',
    description: 'Support our legal aid team with document preparation, case research, and accompaniment to appointments.',
    skills_needed: ['Legal knowledge', 'Administration', 'Communication'],
    location: 'Legal Aid Office + remote',
    date_range: 'Weekdays, 3–4 hours/week',
    spots_available: 2,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    title: 'Translation Volunteer (Amharic)',
    description: 'Help non-English-speaking survivors access support by providing Amharic translation in sessions and for written materials.',
    skills_needed: ['Amharic', 'English', 'Confidentiality'],
    location: 'Remote or in-person',
    date_range: 'As needed',
    spots_available: 3,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-4',
    title: 'Transport Support Volunteer',
    description: 'Assist survivors in getting to appointments safely — medical, legal, or shelter. Own vehicle preferred.',
    skills_needed: ['Driving', 'Reliability', 'Compassion'],
    location: 'City and surrounds',
    date_range: 'Flexible availability needed',
    spots_available: 4,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-5',
    title: 'Platform Development (Tech)',
    description: 'Help improve and maintain the SAFEHAVEN platform. Skills in web development, UX, or data management welcome.',
    skills_needed: ['Web development', 'UX design', 'Data management'],
    location: 'Remote',
    date_range: 'Project-based',
    spots_available: 2,
    created_at: new Date().toISOString(),
  },
]

export default async function VolunteerOpportunitiesPage() {
  const user = await requireAuth()
  const role = await getUserRole(user.id)
  if (role !== 'volunteer') redirect('/dashboard')

  const supabase = await createClient()
  const { data: dbOpportunities, error } = await supabase
    .from('volunteer_opportunities')
    .select('id, title, description, skills_needed, location, date_range, spots_available, created_at')
    .order('created_at', { ascending: false })

  const isDemo = error || !dbOpportunities || dbOpportunities.length === 0
  const opportunities: VolunteerOpportunity[] = isDemo ? DEMO_OPPORTUNITIES : (dbOpportunities as VolunteerOpportunity[])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Volunteer Opportunities</h1>
      <p className="text-gray-500 text-sm mb-6">Browse available opportunities and express your interest.</p>

      {isDemo && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
          <strong>DEMONSTRATION DATA</strong> — These are example opportunities. Real listings will appear once the volunteer coordination system is live.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {opportunities.map(opp => (
          <div key={opp.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900 leading-snug">{opp.title}</h2>
              {opp.spots_available !== null && (
                <span className="ml-3 flex-shrink-0 text-xs text-[#0d6b75] font-medium bg-[#e0f2f4] px-2 py-0.5 rounded-full whitespace-nowrap">
                  {opp.spots_available} spot{opp.spots_available !== 1 ? 's' : ''} open
                </span>
              )}
            </div>

            <p className="text-gray-600 text-sm mb-4 flex-1">{opp.description}</p>

            <div className="space-y-2 text-sm text-gray-500 mb-4">
              {opp.location && <p>📍 {opp.location}</p>}
              {opp.date_range && <p>🗓️ {opp.date_range}</p>}
            </div>

            {opp.skills_needed && opp.skills_needed.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Skills needed</p>
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(opp.skills_needed) ? opp.skills_needed : [opp.skills_needed]).map((skill: string) => (
                    <span key={skill} className="px-2 py-0.5 bg-[#e0f2f4] text-[#0d6b75] text-xs rounded-full font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link
              href="/contact"
              className="inline-flex items-center justify-center h-9 px-4 bg-[#0d6b75] hover:bg-[#094d55] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Express Interest
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-[#f8faf9] rounded-xl p-5 text-sm text-gray-600">
        <p className="font-medium text-gray-800 mb-1">Not seeing the right opportunity?</p>
        <p>Tell us about your skills and we will find the best match for you. <Link href="/contact" className="text-[#0d6b75] underline">Contact us</Link>.</p>
      </div>
    </div>
  )
}
