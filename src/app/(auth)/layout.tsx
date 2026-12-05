import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Account | SAFEHAVEN' }

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{
        background: '#060d14',
        backgroundImage: `
          linear-gradient(135deg, rgba(12,192,223,0.875) 0%, rgba(255,222,89,0.875) 100%)
        `,
      }}
    >
      {/* Frosted backdrop so the gradient shows as border/glow rather than drowning text */}
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <span
              className="text-3xl font-black tracking-widest"
              style={{
                background: 'linear-gradient(135deg, #0cc0df, #ffde59)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 12px rgba(12,192,223,0.5))',
              }}
            >
              SAFEHAVEN
            </span>
          </Link>
          <p className="text-white/60 text-xs mt-1 tracking-widest uppercase">Secure · Confidential · Anonymous</p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'rgba(6, 13, 20, 0.88)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(12,192,223,0.25)',
            boxShadow: '0 0 40px rgba(12,192,223,0.12), 0 0 80px rgba(255,222,89,0.06)',
          }}
        >
          {children}
        </div>

        <p className="text-xs text-white/30 text-center mt-6 max-w-xs mx-auto">
          If you are in immediate danger, do not wait — call emergency services now.
        </p>
      </div>
    </div>
  )
}
