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

  const inputCls = 'w-full bg-[#07100C] border border-[#1e4a30] focus:border-[#20D879] rounded-lg px-3 py-2.5 text-sm text-[#E8FFF3] placeholder-[#2d5a3d] outline-none transition-colors'

  return (
    <>
      <h1 className="text-2xl font-bold text-[#E8FFF3] mb-1">Sign in</h1>
      <p className="text-sm text-[#4a7a5e] mb-6">Welcome back to SAFEHAVEN.</p>

      {error && (
        <div className="mb-4 p-3 bg-[#ff4d4d]/10 border border-[#ff4d4d]/30 rounded-lg text-[#ff9999] text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#7BC99A] mb-1.5">Email</label>
          <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)}
            className={inputCls} placeholder="you@example.com" />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="password" className="text-sm font-medium text-[#7BC99A]">Password</label>
            <Link href="/forgot-password" className="text-xs text-[#20D879] hover:underline">Forgot password?</Link>
          </div>
          <input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)}
            className={inputCls} placeholder="••••••••" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full h-11 bg-[#20D879] hover:bg-[#A4FFD0] text-[#07100C] font-bold rounded-lg transition-all shadow-[0_0_12px_rgba(32,216,121,0.25)] disabled:opacity-50 disabled:shadow-none">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-sm text-[#4a7a5e] text-center mt-6">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-[#20D879] font-medium hover:underline">Create one</Link>
      </p>
      <p className="text-xs text-[#2d5a3d] text-center mt-2">
        You can also <Link href="/report" className="text-[#7BC99A] underline">submit a report anonymously</Link> without an account.
      </p>
    </>
  )
}
