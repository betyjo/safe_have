import Link from 'next/link'

export function Footer() {
  return (
    <footer
      className="mt-auto"
      style={{
        background: 'rgba(6,13,20,0.98)',
        borderTop: '1px solid rgba(12,192,223,0.12)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">

          <div className="md:col-span-2">
            <div
              className="text-xl font-black tracking-widest mb-3"
              style={{
                background: 'linear-gradient(135deg, #0cc0df, #ffde59)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              SAFEHAVEN
            </div>
            <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              A secure, confidential platform for reporting gender-based violence
              and connecting survivors with verified support services.
            </p>
            <div
              className="mt-4 p-3 rounded-lg text-xs"
              style={{
                background: 'rgba(255,222,89,0.07)',
                border: '1px solid rgba(255,222,89,0.2)',
                color: '#ffde59',
              }}
            >
              ⚠ DEMONSTRATION PLATFORM — Not a substitute for emergency services.
              If you are in immediate danger, call your local emergency number now.
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#0cc0df' }}>
              Platform
            </div>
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
                  <Link
                    href={href}
                    className="transition-colors hover:text-[#0cc0df]"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: '#ffde59' }}>
              Resources
            </div>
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
                  <Link
                    href={href}
                    className="transition-colors hover:text-[#ffde59]"
                    style={{ color: 'rgba(255,255,255,0.3)' }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="pt-6 text-xs"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.2)' }}
        >
          <p>&copy; 2025 SAFEHAVEN. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
