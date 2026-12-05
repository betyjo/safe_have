'use client'

import { useState } from 'react'
import Link from 'next/link'
import { QuickExit } from './QuickExit'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/find-support', label: 'Find Support' },
  { href: '/volunteer', label: 'Volunteer' },
  { href: '/report-problem', label: 'Report Problem' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: '✦ AI Assistant' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 border-b border-[#1e4a30] bg-[#07100C]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="text-xl font-bold tracking-widest text-[#20D879] text-glow">
              SAFE<span className="text-[#A4FFD0]">HAVEN</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#7BC99A] hover:text-[#20D879] hover:bg-[#10291B] transition-all"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/report"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#20D879] hover:bg-[#A4FFD0] text-[#07100C] text-sm font-bold transition-all shadow-[0_0_12px_rgba(32,216,121,0.3)] hover:shadow-[0_0_20px_rgba(32,216,121,0.5)]"
            >
              Report Abuse
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-[#1e4a30] text-[#7BC99A] hover:border-[#20D879] hover:text-[#20D879] text-sm font-medium transition-all"
            >
              Dashboard
            </Link>
            <QuickExit />
          </div>

          {/* Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <QuickExit />
            <button
              onClick={() => setOpen(!open)}
              className="p-2 rounded-lg text-[#7BC99A] hover:text-[#20D879] hover:bg-[#10291B] transition-colors"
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
        <div className="md:hidden border-t border-[#1e4a30] bg-[#07100C]">
          <div className="px-4 py-4 flex flex-col gap-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#7BC99A] hover:text-[#20D879] hover:bg-[#10291B] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-[#1e4a30] mt-2">
              <Link
                href="/report"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[#20D879] text-[#07100C] text-sm font-bold"
              >
                Report Abuse
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-[#1e4a30] text-[#7BC99A] text-sm font-medium"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
