import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BarChart3, Globe2, ListOrdered, Scale, Sparkles, SlidersHorizontal, Target } from 'lucide-react'
import { api } from '../lib/api'
import { CountUp, CountryPicker, Reveal } from '../components/ui'
import WorldMap from '../components/WorldMap'
import { RISK } from '../lib/format'

const PHRASES = [
  { text: 'which countries need help first', to: '/priority' },
  { text: 'what happens if more teens finish school', to: '/simulate' },
  { text: 'where girls are being left behind', to: '/equity' },
  { text: 'how far a country is from catching up', to: '/map' },
]

function useTypewriter() {
  const [state, setState] = useState({ text: PHRASES[0].text, index: 0 })
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let i = 0
    let j = 0
    let deleting = false
    let t: ReturnType<typeof setTimeout>
    const tick = () => {
      const full = PHRASES[i].text
      if (!deleting) {
        j++
        if (j >= full.length) {
          j = full.length
          deleting = true
          setState({ text: full, index: i })
          t = setTimeout(tick, 1800)
          return
        }
      } else {
        j--
        if (j <= 0) {
          j = 0
          deleting = false
          i = (i + 1) % PHRASES.length
        }
      }
      setState({ text: PHRASES[i].text.slice(0, j), index: i })
      t = setTimeout(tick, deleting ? 22 : 48)
    }
    setState({ text: '', index: 0 })
    t = setTimeout(tick, 500)
    return () => clearTimeout(t)
  }, [])
  return state
}

const CARDS = [
  { to: '/map', icon: Globe2, title: 'World map', text: 'Spin the globe and click any country to see where learning is strong or weak.' },
  { to: '/priority', icon: ListOrdered, title: 'Who needs help first', text: 'A ranked list you can adjust to what matters most to you.' },
  { to: '/simulate', icon: SlidersHorizontal, title: 'What-if simulator', text: 'Move a slider and see what could change for a country.' },
  { to: '/equity', icon: Scale, title: 'Girls and boys', text: 'See where one group is being left behind in school.' },
  { to: '/target', icon: Target, title: 'Where to target', text: 'Where learning is weakest and reusable materials could go first.' },
  { to: '/ask', icon: Sparkles, title: 'Ask the AI', text: 'Ask a question in plain words. It shows exactly how it got its answer.' },
]

export default function Landing() {
  const nav = useNavigate()
  const { text, index } = useTypewriter()
  const ov = useQuery({ queryKey: ['overview'], queryFn: api.overview })
  const map = useQuery({ queryKey: ['map', null], queryFn: () => api.map(null) })
  const o = ov.data
  const ssa = o?.by_region['Sub-Saharan Africa']?.urgent ?? 0
  const sas = o?.by_region['South Asia']?.urgent ?? 0
  const urgent = o?.by_risk.urgent ?? 0

  return (
    <div>
      {/* Hero */}
      <section className="dots relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-muted">
              <span className="h-2 w-2 rounded-full bg-brand" />
              Education data from {o?.countries_scored ?? 166} countries, in plain words
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Find out
              <br />
              <Link to={PHRASES[index].to} className="text-brand hover:text-brand-dark">
                {text}
                <span className="cursor ml-0.5 inline-block w-[3px] translate-y-1 bg-brand align-baseline" style={{ height: '0.9em' }} />
              </Link>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              EduCheck turns education data into clear answers for planners, donors and ministries. See who is falling behind, why, and
              what could help most. No data science needed.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/map" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-brand-dark">
                Explore the world map <ArrowRight size={18} />
              </Link>
              <Link to="/ask" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-base font-semibold text-ink transition hover:border-brand">
                <Sparkles size={18} className="text-brand" /> Ask the AI
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted">
              <span>Or look up a country:</span>
              <CountryPicker value="" onChange={(c) => c && nav(`/country/${c}`)} placeholder="Choose a country" className="w-60" />
            </div>
          </div>

          <div className="relative">
            <div className="relative h-[430px] overflow-hidden rounded-3xl border border-night2 bg-night shadow-2xl sm:h-[500px]">
              {map.data ? (
                <WorldMap
                  rows={map.data.countries}
                  unscorable={map.data.unscorable.map((u) => u.code)}
                  metric="risk"
                  spin
                  onSelect={(c) => nav(`/country/${c}`)}
                  className="h-full w-full"
                />
              ) : (
                <div className="grid h-full place-items-center text-sm text-white/60">Loading the globe</div>
              )}
              <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-night2/90 px-3 py-1.5 text-xs font-medium text-white/80">
                Click any country
              </div>
              <div className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap gap-3 rounded-xl bg-night2/90 px-3 py-2 text-xs text-white/85">
                {(['urgent', 'support', 'on_track'] as const).map((k) => (
                  <span key={k} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: RISK[k].color }} />
                    {RISK[k].label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[
            { v: o?.countries_scored ?? 0, s: '', l: 'countries we can assess' },
            { v: urgent, s: '', l: 'need urgent help' },
            { v: urgent ? Math.round(((ssa + sas) / urgent) * 100) : 0, s: '%', l: 'of those are in Sub-Saharan Africa and South Asia' },
            { v: 9, s: ' months', l: 'typical error on countries the model never saw' },
          ].map((n) => (
            <Reveal key={n.l}>
              <div className="text-5xl font-extrabold tracking-tight text-ink">
                <CountUp value={n.v} suffix={n.s} />
              </div>
              <div className="mt-1 text-sm text-muted">{n.l}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What do you want to check */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16">
          <Reveal>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">What do you want to check?</h2>
            <p className="mt-2 max-w-2xl text-muted">Pick a question. Each one opens a page that answers it in plain language.</p>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CARDS.map((c, i) => (
              <Reveal key={c.to} delay={i * 60}>
                <Link
                  to={c.to}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-bg p-6 transition hover:-translate-y-1 hover:border-brand hover:shadow-lg"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                    <c.icon size={22} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{c.title}</h3>
                  <p className="mt-1 flex-1 text-[15px] leading-relaxed text-muted">{c.text}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    Open <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-6">
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brand">
              <BarChart3 size={16} /> Or see the full dashboard <ArrowRight size={14} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How it works</h2>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { n: '1', t: 'Real education data', d: 'Out-of-school children, teens finishing middle school, income, teachers and school resources from the World Bank, UNESCO and the IMF.' },
            { n: '2', t: 'A model that learned the pattern', d: 'It estimates how many years of schooling really count in each country. It was checked on 25 countries it had never seen.' },
            { n: '3', t: 'Plain answers you can act on', d: 'Who needs help first, what could change, and where girls or boys are behind. Ask the AI anything and see how it got its answer.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <div className="h-full rounded-2xl border border-line bg-white p-6">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-ink text-sm font-bold text-white">{s.n}</div>
                <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Honesty */}
      <section className="px-5 pb-20">
        <Reveal>
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-night p-8 text-white sm:p-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">We tell you when we do not know.</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {[
                { t: 'Missing data is shown, not hidden', d: 'Some countries, like Nigeria, have no out-of-school rate in the datasets we were given. We say so and show what is known instead of guessing.' },
                { t: 'Every number has a year', d: 'Data older than 2010 is tagged "old data" so nobody mistakes it for today.' },
                { t: 'What-ifs are patterns, not promises', d: 'A simulator result shows what goes together in the data. It is not a guaranteed forecast.' },
              ].map((x) => (
                <div key={x.t} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="font-bold">{x.t}</div>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/70">{x.d}</p>
                </div>
              ))}
            </div>
            <Link to="/method" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand">
              See exactly how it works and what it cannot do <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
