'use client'

import { useState, type FormEvent } from 'react'

export default function ReportProblemPage() {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/problem-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, description, contact_email: contactEmail }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Something went wrong. Please try again.')
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <main className="flex-1 py-16 px-4">
        <div className="max-w-xl mx-auto text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✓</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Report submitted</h1>
          <p className="text-gray-600">Thank you for letting us know. Our team will review your report and take appropriate action. If you provided a contact email, we may follow up with you.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-[#1e3a5f] mb-4">Report a Problem</h1>
        <p className="text-gray-600 text-lg mb-8">
          Encountered an issue with the platform? Let us know so we can fix it. Your report helps keep SAFEHAVEN safe and working for everyone.
        </p>

        {error && (
          <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-gray-100 shadow-sm p-8">
          <div>
            <label htmlFor="rp-subject" className="block text-sm font-medium text-gray-700 mb-1">Subject <span className="text-red-600">*</span></label>
            <input
              id="rp-subject"
              type="text"
              required
              maxLength={200}
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Brief description of the issue"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
            />
          </div>

          <div>
            <label htmlFor="rp-description" className="block text-sm font-medium text-gray-700 mb-1">Description <span className="text-red-600">*</span></label>
            <textarea
              id="rp-description"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Please describe the problem in detail — what happened, what you expected, and any steps to reproduce it."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
            />
          </div>

          <div>
            <label htmlFor="rp-email" className="block text-sm font-medium text-gray-700 mb-1">Contact email <span className="text-gray-400 font-normal">(optional)</span></label>
            <input
              id="rp-email"
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              placeholder="If you'd like a follow-up response"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#1e3a5f] hover:bg-[#162d4a] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Submitting…' : 'Submit report'}
          </button>
        </form>
      </div>
    </main>
  )
}
