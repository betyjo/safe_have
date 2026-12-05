'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'

const ROLES = [
  {
    value: 'survivor',
    label: 'Survivor',
    description: 'Seeking support, reporting abuse, or accessing services',
    icon: '🛡️',
  },
  {
    value: 'volunteer',
    label: 'Volunteer',
    description: 'Offering time, skills, or expertise to support survivors',
    icon: '🤝',
  },
  {
    value: 'provider',
    label: 'Service Provider',
    description: 'An organisation offering verified support services',
    icon: '🏥',
  },
  {
    value: 'caseworker',
    label: 'Caseworker',
    description: 'A trained professional reviewing reports and managing cases',
    icon: '📋',
  },
  {
    value: 'admin',
    label: 'Administrator',
    description: 'Platform management and oversight (requires approval)',
    icon: '⚙️',
  },
]

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('survivor')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, password, role }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Registration failed. Please try again.')
      } else {
        setSuccess(data.message ?? 'Account created! Please check your email to confirm.')
      }
    } catch {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = [
    'w-full rounded-xl px-4 py-3 text-sm text-white placeholder-white/30',
    'outline-none transition-all duration-200',
    'bg-white/5 border border-white/10',
    'focus:border-[#0cc0df] focus:bg-white/8 focus:shadow-[0_0_0_2px_rgba(12,192,223,0.2)]',
  ].join(' ')

  if (success) {
    return (
      <div className="text-center py-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl"
          style={{ background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))' }}
        >
          ✓
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Account created</h1>
        <p className="text-sm text-white/50 mb-6">{success}</p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center h-11 px-6 rounded-xl font-bold text-sm text-[#060d14] transition-all"
          style={{ background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))' }}
        >
          Go to sign in
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-white mb-1">Create an account</h1>
      <p className="text-sm text-white/40 mb-7">Join SAFEHAVEN to access your dashboard.</p>

      {error && (
        <div className="mb-5 p-3 rounded-xl bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 text-[#ff9999] text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Full name */}
        <div>
          <label htmlFor="full-name" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
            Full name
          </label>
          <input
            id="full-name" type="text" required
            value={fullName} onChange={e => setFullName(e.target.value)}
            className={inputCls} placeholder="Your full name"
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
            Email address
          </label>
          <input
            id="email" type="email" required autoComplete="email"
            value={email} onChange={e => setEmail(e.target.value)}
            className={inputCls} placeholder="you@example.com"
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
            Password
          </label>
          <input
            id="password" type="password" required minLength={8} autoComplete="new-password"
            value={password} onChange={e => setPassword(e.target.value)}
            className={inputCls} placeholder="Minimum 8 characters"
          />
        </div>

        {/* Role selector */}
        <div>
          <p className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-3">
            I am joining as
          </p>
          <div className="space-y-2">
            {ROLES.map(r => (
              <label
                key={r.value}
                className={[
                  'flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all border',
                  role === r.value
                    ? 'border-[#0cc0df] bg-[#0cc0df]/10'
                    : 'border-white/8 bg-white/3 hover:border-white/20',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={role === r.value}
                  onChange={() => setRole(r.value)}
                  className="sr-only"
                />
                <span className="text-xl flex-shrink-0 mt-0.5">{r.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${role === r.value ? 'text-[#0cc0df]' : 'text-white'}`}>
                      {r.label}
                    </span>
                    {role === r.value && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-full font-semibold text-[#060d14]"
                        style={{ background: 'linear-gradient(135deg, #0cc0df, #ffde59)' }}
                      >
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/35 mt-0.5 leading-relaxed">{r.description}</p>
                </div>
              </label>
            ))}
          </div>
          {role === 'admin' && (
            <p className="mt-2 text-xs text-[#ffde59]/70 pl-1">
              ⚠ Admin accounts require manual approval before dashboard access is granted.
            </p>
          )}
          {role === 'caseworker' && (
            <p className="mt-2 text-xs text-[#0cc0df]/70 pl-1">
              ℹ Caseworker access is verified by the platform team after registration.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl font-bold text-sm transition-all disabled:opacity-50"
          style={{
            background: loading
              ? 'rgba(12,192,223,0.4)'
              : 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))',
            color: '#060d14',
            boxShadow: loading ? 'none' : '0 0 20px rgba(12,192,223,0.3)',
          }}
        >
          {loading ? 'Creating account…' : 'Create account →'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-white/10 text-center">
        <p className="text-sm text-white/40">
          Already have an account?{' '}
          <Link href="/login" className="text-[#0cc0df] font-semibold hover:text-[#ffde59] transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </>
  )
}
