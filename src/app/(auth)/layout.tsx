import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Account' }

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#07100C] px-4 py-12"
         style={{
           backgroundImage: 'radial-gradient(ellipse at 60% 30%, rgba(32,216,121,0.07) 0%, transparent 60%)',
         }}>
      <Link href="/" className="mb-8">
        <span className="text-2xl font-black tracking-widest text-[#20D879]"
              style={{ textShadow: '0 0 20px rgba(32,216,121,0.4)' }}>
          SAFE<span className="text-[#A4FFD0]">HAVEN</span>
        </span>
      </Link>

      <div className="w-full max-w-md bg-[#10291B] rounded-2xl border border-[#1e4a30] p-8">
        {children}
      </div>

      <p className="text-xs text-[#2d5a3d] mt-6 text-center max-w-xs">
        If you are in immediate danger, do not wait — call emergency services now.
      </p>
    </div>
  )
}
