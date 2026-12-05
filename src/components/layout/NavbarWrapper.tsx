'use client'

import dynamic from 'next/dynamic'

// usePathname() cannot run during static prerender of server components.
// This 'use client' wrapper allows ssr: false inside a client boundary.
const NavbarClient = dynamic(
  () => import('./Navbar').then(m => ({ default: m.Navbar })),
  {
    ssr: false,
    loading: () => (
      <nav
        className="h-16 bg-white border-b border-gray-200 sticky top-0 z-50"
        aria-hidden="true"
      />
    ),
  }
)

export function NavbarWrapper() {
  return <NavbarClient />
}
