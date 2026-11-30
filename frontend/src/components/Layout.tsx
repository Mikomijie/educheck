import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { useView } from '../lib/view'

const NAV = [
  { to: '/insights', label: 'Analytics' },
  { to: '/map', label: 'World map' },
  { to: '/priority', label: 'Priorities' },
  { to: '/simulate', label: 'What-if' },
  { to: '/target', label: 'Where to target' },
]
const MORE = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/equity', label: 'Girls and boys' },
  { to: '/method', label: 'How it works' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-night text-brand">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-tight text-ink">EduCheck</span>
    </Link>
  )
}

function ViewToggle() {
  const { detailed, setDetailed } = useView()
  return (
    <div className="flex rounded-full border border-line bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Level of detail">
      {[
        { v: false, l: 'Simple' },
        { v: true, l: 'Detailed' },
      ].map((o) => (
        <button
          key={o.l}
          onClick={() => setDetailed(o.v)}
          className={`rounded-full px-3 py-1.5 transition ${detailed === o.v ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Logo />
          <nav className="hidden items-center gap-0.5 xl:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-brand-soft text-brand-dark' : 'text-muted hover:text-ink'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <details className="relative">
              <summary className="cursor-pointer list-none whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-ink">More</summary>
              <div className="absolute right-0 top-full z-40 mt-1 w-44 rounded-xl border border-line bg-white p-1 shadow-lg">
                {MORE.map((n) => (
                  <NavLink key={n.to} to={n.to} onClick={(e) => e.currentTarget.closest('details')?.removeAttribute('open')} className="block rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-brand-soft hover:text-ink">
                    {n.label}
                  </NavLink>
                ))}
              </div>
            </details>
          </nav>
          <div className="flex items-center gap-3">
            <ViewToggle />
            <Link
              to="/ask"
              className="hidden items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark sm:inline-flex"
            >
              <Sparkles size={15} /> Ask the AI
            </Link>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 xl:hidden">
          {[...NAV, ...MORE, { to: '/ask', label: 'Ask the AI' }].map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-brand-soft text-brand-dark' : 'text-muted'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted">
          <span>EduCheck. Built by team WINNERS FC for the 10Alytics Global Hackathon 2026, Education track.</span>
          <span>Data: World Bank, UNESCO Institute for Statistics, IMF. Every number shows its year.</span>
        </div>
      </footer>
    </div>
  )
}
