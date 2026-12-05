import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-[#1e4a30] bg-[#07100C] text-[#4a7a5e] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">

          <div className="md:col-span-2">
            <div className="text-xl font-bold tracking-widest text-[#20D879] mb-3">
              SAFE<span className="text-[#A4FFD0]">HAVEN</span>
            </div>
            <p className="text-sm text-[#7BC99A] leading-relaxed max-w-sm">
              A secure, confidential platform for reporting gender-based violence
              and connecting survivors with verified support services.
            </p>
            <div className="mt-4 p-3 rounded-lg bg-[#10291B] border border-[#1e4a30] text-xs text-[#f59e0b]">
              ⚠ DEMONSTRATION PLATFORM — Not a substitute for emergency services.
              If you are in immediate danger, call your local emergency number now.
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#20D879] uppercase tracking-widest mb-4">Platform</div>
            <ul className="space-y-2 text-sm">
              {[
                ['/', 'Home'],
                ['/report', 'Report Abuse'],
                ['/find-support', 'Find Support'],
                ['/how-it-works', 'How It Works'],
                ['/about', 'About'],
                ['/ai-assistant', 'AI Assistant'],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-[#4a7a5e] hover:text-[#20D879] transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#20D879] uppercase tracking-widest mb-4">Resources</div>
            <ul className="space-y-2 text-sm">
              {[
                ['/safety', 'Safety & Privacy'],
                ['/volunteer', 'Volunteer'],
                ['/donate', 'Donate'],
                ['/contact', 'Contact'],
                ['/report-problem', 'Report a Problem'],
                ['/rebuild', 'Rebuild Independence'],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-[#4a7a5e] hover:text-[#20D879] transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#1e4a30] text-xs text-[#2d5a3d]">
          <p>&copy; 2025 SAFEHAVEN. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
