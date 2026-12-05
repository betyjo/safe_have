import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="flex-1 bg-[#07100C]">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">

        {/* SVG background art — abstract female silhouette + particle network */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <svg
            className="w-full h-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="heroGlow" cx="60%" cy="40%" r="50%">
                <stop offset="0%" stopColor="#20D879" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#07100C" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heroGlow2" cx="20%" cy="80%" r="40%">
                <stop offset="0%" stopColor="#A4FFD0" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#07100C" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Background fill */}
            <rect width="1440" height="900" fill="#07100C" />
            <rect width="1440" height="900" fill="url(#heroGlow)" />
            <rect width="1440" height="900" fill="url(#heroGlow2)" />

            {/* Fine grid */}
            <g stroke="#1e4a30" strokeWidth="0.4" opacity="0.5">
              {Array.from({ length: 30 }).map((_, i) => (
                <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="900" />
              ))}
              {Array.from({ length: 20 }).map((_, i) => (
                <line key={`h${i}`} x1="0" y1={i * 50} x2="1440" y2={i * 50} />
              ))}
            </g>

            {/* Abstract female silhouette */}
            <g opacity="0.18" fill="none" stroke="#20D879" strokeWidth="1.2">
              {/* Head */}
              <ellipse cx="900" cy="180" rx="55" ry="65" />
              {/* Neck */}
              <rect x="882" y="242" width="36" height="38" rx="6" />
              {/* Shoulders + torso */}
              <path d="M780 290 Q900 260 1020 290 L1040 480 Q900 520 760 480 Z" />
              {/* Arms */}
              <path d="M780 300 Q730 380 760 460" />
              <path d="M1020 300 Q1070 380 1040 460" />
            </g>

            {/* Particle network */}
            {[
              [120, 150], [220, 300], [80, 420], [310, 200], [180, 500],
              [400, 130], [500, 320], [350, 480], [600, 200], [480, 580],
              [1200, 180], [1100, 320], [1300, 420], [1050, 500], [1350, 280],
              [700, 700], [850, 750], [600, 820], [1000, 760], [1150, 680],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.5" fill="#20D879" opacity="0.5" />
            ))}

            {/* Connecting lines between particles */}
            {[
              '120,150 220,300', '220,300 180,500', '120,150 310,200',
              '310,200 400,130', '400,130 500,320', '500,320 350,480',
              '1200,180 1100,320', '1100,320 1050,500', '1200,180 1300,420',
              '700,700 850,750', '850,750 1000,760', '600,820 700,700',
            ].map((pts, i) => (
              <polyline
                key={i}
                points={pts}
                fill="none"
                stroke="#20D879"
                strokeWidth="0.6"
                opacity="0.2"
              />
            ))}

            {/* Accent circles */}
            <circle cx="900" cy="450" r="280" stroke="#20D879" strokeWidth="0.5" fill="none" opacity="0.07" />
            <circle cx="900" cy="450" r="380" stroke="#20D879" strokeWidth="0.3" fill="none" opacity="0.04" />
          </svg>
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1e4a30] bg-[#10291B]/60 text-[#7BC99A] text-xs font-medium mb-8 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#20D879] animate-pulse" />
            Secure · Confidential · Anonymous
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-none">
            <span className="text-white">YOU ARE</span>
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #0cc0df, #ffde59)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 30px rgba(12,192,223,0.4))',
              }}
            >
              NOT ALONE
            </span>
          </h1>

          <p className="text-lg md:text-xl text-[#7BC99A] mb-10 max-w-2xl mx-auto leading-relaxed">
            SAFEHAVEN is a secure platform for reporting gender-based violence,
            accessing verified support, and rebuilding independence — with AI
            guidance available 24/7.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/report"
              className="inline-flex items-center justify-center h-13 px-8 rounded-xl text-base font-black transition-all text-[#060d14]"
              style={{
                background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))',
                boxShadow: '0 0 24px rgba(12,192,223,0.35)',
              }}
            >
              Report Abuse Safely →
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center justify-center h-13 px-8 rounded-xl text-base font-semibold transition-all"
              style={{ border: '1px solid rgba(12,192,223,0.4)', color: '#0cc0df' }}
            >
              ✦ Talk to AI Assistant
            </Link>
          </div>
        </div>
      </section>

      {/* ── THREE CTAs ──────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: '🛡️',
                title: 'Report Abuse Safely',
                desc: 'Submit a confidential report about abuse you experienced or witnessed. Anonymous reporting available.',
                href: '/report',
                label: 'Start a Report',
                accent: true,
              },
              {
                icon: '🤝',
                title: 'Find Support',
                desc: 'Connect with verified organisations offering emergency help, healthcare, legal aid, counselling, and shelter.',
                href: '/find-support',
                label: 'Browse Services',
                accent: false,
              },
              {
                icon: '🌱',
                title: 'Rebuild Independence',
                desc: 'Access resources for financial independence, employment, housing, training, and volunteer opportunities.',
                href: '/rebuild',
                label: 'Explore Resources',
                accent: false,
              },
            ].map(card => (
              <div
                key={card.title}
                className="rounded-2xl border border-[#1e4a30] bg-[#10291B] p-8 flex flex-col hover:border-[#20D879] hover:shadow-[0_0_20px_rgba(32,216,121,0.08)] transition-all group"
              >
                <div className="text-3xl mb-4">{card.icon}</div>
                <h2 className="text-xl font-bold text-[#E8FFF3] mb-3 group-hover:text-[#20D879] transition-colors">
                  {card.title}
                </h2>
                <p className="text-[#7BC99A] text-sm mb-6 flex-1 leading-relaxed">{card.desc}</p>
                <Link
                  href={card.href}
                  className={`inline-flex items-center justify-center h-10 px-5 rounded-lg text-sm font-semibold transition-all ${
                    card.accent
                      ? 'bg-[#20D879] text-[#07100C] hover:bg-[#A4FFD0]'
                      : 'border border-[#1e4a30] text-[#7BC99A] hover:border-[#20D879] hover:text-[#20D879]'
                  }`}
                >
                  {card.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI ASSISTANT BANNER ─────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div
            className="rounded-2xl p-10 text-center"
            style={{
              background: 'rgba(12,192,223,0.05)',
              border: '1px solid rgba(12,192,223,0.2)',
              boxShadow: '0 0 40px rgba(12,192,223,0.07)',
            }}
          >
            <div className="text-4xl mb-4">✦</div>
            <h2
              className="text-3xl font-bold mb-3"
              style={{
                background: 'linear-gradient(135deg, #0cc0df, #ffde59)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              SAFEHAVEN AI Companion
            </h2>
            <p className="text-[#7BC99A] mb-6 max-w-xl mx-auto">
              Ask anything about GBV, available services, legal rights, or how to submit a report.
              Available 24/7 in English and Amharic.
            </p>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center justify-center h-12 px-8 rounded-xl font-black transition-all text-[#060d14]"
              style={{
                background: 'linear-gradient(135deg, rgba(12,192,223,0.875), rgba(255,222,89,0.875))',
                boxShadow: '0 0 16px rgba(12,192,223,0.3)',
              }}
            >
              Start a conversation →
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────── */}
      <section className="py-20 px-4 border-t border-[#1e4a30]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-[#E8FFF3] mb-14">How it works</h2>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { n: '01', title: 'Submit a report', desc: 'Complete a confidential report at your own pace. No account required. Your privacy is protected.' },
              { n: '02', title: 'Caseworker review', desc: 'A trained caseworker reviews your report and identifies the most appropriate support services.' },
              { n: '03', title: 'Connect & recover', desc: 'Get connected with verified support organisations and begin your path toward safety and independence.' },
            ].map(step => (
              <div key={step.n} className="text-center">
                <div
                  className="w-14 h-14 rounded-full border border-[#20D879] flex items-center justify-center mx-auto mb-5 text-[#20D879] font-black text-lg"
                  style={{ boxShadow: '0 0 14px rgba(32,216,121,0.15)' }}
                >
                  {step.n}
                </div>
                <h3 className="font-semibold text-[#E8FFF3] mb-2">{step.title}</h3>
                <p className="text-[#7BC99A] text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SAFETY NOTICE ──────────────────────────────────── */}
      <section className="py-10 px-4 bg-[#ff4d4d]/10 border-y border-[#ff4d4d]/30">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#ff4d4d] font-bold text-lg">
            If you are in immediate danger, call emergency services now.
          </p>
          <p className="text-[#E8FFF3]/60 text-sm mt-1">
            SAFEHAVEN cannot dispatch emergency assistance. Use the Quick Exit button in the navbar to leave this site quickly.
          </p>
        </div>
      </section>

    </main>
  )
}
