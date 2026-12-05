'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Login failed. Please try again.')
      } else {
        router.push('/dashboard')
        router.refresh()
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

  return (
    <>
      <h1 className="text-2xl font-bold text-white mb-1">Sign in</h1>
      <p className="text-sm text-white/40 mb-7">Welcome back to SAFEHAVEN.</p>

      {error && (
        <div className="mb-5 p-3 rounded-xl bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 text-[#ff9999] text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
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

        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="password" className="text-xs font-semibold text-white/50 uppercase tracking-widest">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-[#0cc0df] hover:text-[#ffde59] transition-colors">
              Forgot password?
            </Link>
          </div>
          <input
            id="password" type="password" required autoComplete="current-password"
            value={password} onChange={e => setPassword(e.target.value)}
            className={inputCls} placeholder="••••••••"
          />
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
          {loading ? 'Signing in…' : 'Sign in →'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-white/10 space-y-3 text-center">
        <p className="text-sm text-white/40">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-[#0cc0df] font-semibold hover:text-[#ffde59] transition-colors">
            Create one
          </Link>
        </p>
        <p className="text-xs text-white/25">
          Or{' '}
          <Link href="/report" className="text-white/40 underline hover:text-white/60 transition-colors">
            submit a report anonymously
          </Link>{' '}
          without an account
        </p>
      </div>
    </>
  )
}
