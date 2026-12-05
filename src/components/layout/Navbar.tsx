'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { QuickExit } from './QuickExit'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/find-support', label: 'Find Support' },
  { href: '/volunteer', label: 'Volunteer' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: '✦ AI' },
]

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-md"
      style={{
        background: 'rgba(6,13,20,0.92)',
        borderBottom: '1px solid rgba(12,192,223,0.15)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span
              className="text-xl font-black tracking-widest"
              style={{
                background: 'linear-gradient(135deg, #0cc0df, #ffde59)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              SAFEHAVEN
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  color: pathname === link.href ? '#0cc0df' : 'rgba(255,255,255,0.5)',
                  background: pathname === link.href ? 'rgba(12,192,223,0.08)' : 'transparent',
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg text-sm font-medium transition-all"
              style={{ color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              Sign in
            </Link>
            <Link
              href="/report"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg text-sm font-bold transition-all text-[#060d14]"
              style={{
                background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))',
                boxShadow: '0 0 14px rgba(12,192,223,0.3)',
              }}
            >
              Report Abuse
            </Link>
            <QuickExit />
          </div>

          {/* Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <QuickExit />
            <button
              onClick={() => setOpen(!open)}
              className="p-2 rounded-lg transition-colors"
              style={{ color: 'rgba(255,255,255,0.5)' }}
              aria-label="Toggle menu"
            >
              {open ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="md:hidden"
          style={{ borderTop: '1px solid rgba(12,192,223,0.1)', background: 'rgba(6,13,20,0.98)' }}
        >
          <div className="px-4 py-4 flex flex-col gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
                style={{ color: pathname === link.href ? '#0cc0df' : 'rgba(255,255,255,0.5)' }}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center h-10 px-4 rounded-lg text-sm font-medium"
                style={{ color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                Sign in
              </Link>
              <Link
                href="/report"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center h-10 px-4 rounded-lg text-sm font-bold text-[#060d14]"
                style={{ background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))' }}
              >
                Report Abuse
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
