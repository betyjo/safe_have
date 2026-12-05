'use client'

import { useState, useEffect, type FormEvent } from 'react'

const SKILL_OPTIONS = [
  'Counselling', 'Legal Aid', 'Transportation', 'Translation / Amharic',
  'Healthcare', 'Childcare', 'IT / Technology', 'Administration',
  'Fundraising', 'Peer Support', 'Education / Training',
]

export default function VolunteerProfilePage() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [availability, setAvailability] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  function toggleSkill(skill: string) {
    setSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (skills.length === 0) {
      setError('Please select at least one skill or area of interest.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/volunteer/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, skills, availability }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Something went wrong. Please try again.')
      } else {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My Volunteer Profile</h1>
      <p className="text-gray-500 text-sm mb-8">Keep your skills and availability up to date so we can match you with the best opportunities.</p>

      {success && (
        <div className="mb-5 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-medium">
          ✓ Profile updated successfully.
        </div>
      )}
      {error && (
        <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl border border-gray-100 shadow-sm p-8">
        <div>
          <label htmlFor="prf-name" className="block text-sm font-medium text-gray-700 mb-1">
            Full name
          </label>
          <input
            id="prf-name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name as it should appear on opportunities"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b75]"
          />
        </div>

        <div>
          <label htmlFor="prf-phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone number <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            id="prf-phone"
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+1 234 567 8900"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b75]"
          />
        </div>

        <div>
          <p className="block text-sm font-medium text-gray-700 mb-2">
            Skills &amp; areas of interest <span className="text-red-600">*</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SKILL_OPTIONS.map(skill => (
              <label
                key={skill}
                className={`flex items-center gap-2 cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors ${
                  skills.includes(skill)
                    ? 'border-[#0d6b75] bg-[#e0f2f4] text-[#0d6b75] font-medium'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={skills.includes(skill)}
                  onChange={() => toggleSkill(skill)}
                />
                <span className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center text-xs ${
                  skills.includes(skill) ? 'bg-[#0d6b75] border-[#0d6b75] text-white' : 'border-gray-300'
                }`}>
                  {skills.includes(skill) ? '✓' : ''}
                </span>
                {skill}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="prf-avail" className="block text-sm font-medium text-gray-700 mb-1">
            Availability
          </label>
          <input
            id="prf-avail"
            type="text"
            value={availability}
            onChange={e => setAvailability(e.target.value)}
            placeholder="e.g. weekday evenings, weekends, flexible"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0d6b75]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-[#0d6b75] hover:bg-[#094d55] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}
