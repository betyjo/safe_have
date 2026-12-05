'use client'

export function QuickExit() {
  return (
    <a
      href="https://www.google.com"
      rel="noreferrer"
      title="Quickly leave this site (note: cannot erase your browser history)"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ff4d4d] hover:bg-[#ff6b6b] text-white text-xs font-bold transition-all shadow-[0_0_10px_rgba(255,77,77,0.3)] hover:shadow-[0_0_16px_rgba(255,77,77,0.5)]"
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      Quick Exit
    </a>
  )
}
