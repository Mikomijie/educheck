import { Compass, Globe2, Leaf, Users } from 'lucide-react'
import { Reveal } from './ui'

export function ImpactSection() {
  const items = [
    { icon: Users, t: 'Who benefits', d: 'Ministries, donors and planners decide where help goes first. We flag 53 countries as needing urgent help, and 70% of them are in Africa south of the Sahara and South Asia.' },
    { icon: Globe2, t: 'Works for any country', d: 'It runs on public data from the World Bank, UNESCO Institute for Statistics and the IMF. The same method works for every country that has the three inputs, and the data can be refreshed each year.' },
    { icon: Leaf, t: 'Supports SDG 12', d: 'Where to target shows where lessons on sustainable living and reusable learning materials should start first. Primary school comes first where finishing school is weakest, otherwise middle school.' },
    { icon: Compass, t: 'Measurable today', d: '166 countries assessed, 53 flagged, and a typical error of about 8 months on countries the model never saw.' },
  ]
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <div className="text-sm font-semibold uppercase tracking-wide text-brand">Impact and scale</div>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Who benefits, and how it grows</h2>
          <p className="mt-2 max-w-2xl text-muted">Built so that the next planner, in any country, can use it too.</p>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((s, i) => (
            <Reveal key={s.t} delay={i * 70}>
              <div className="h-full rounded-2xl border border-line bg-bg p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <s.icon size={22} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{s.t}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TeamSection() {
  const people = [
    { n: 'Oluwadamilola Abioye', r: 'Data science', d: 'The analysis notebook and the prediction model.' },
    { n: 'Michael Omijie', r: 'Product and engineering', d: 'The live app, the backend and the AI assistant.' },
    { n: 'Israel Gold', r: 'Design', d: 'The look and the story of the product.' },
  ]
  return (
    <section className="px-5 pb-16">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="text-sm font-semibold uppercase tracking-wide text-brand">The team</div>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Team WINNERS FC</h2>
          <p className="mt-2 max-w-2xl text-muted">Built for the 10Alytics Global Hackathon 2026, Education track.</p>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {people.map((p, i) => (
            <Reveal key={p.n} delay={i * 70}>
              <div className="h-full rounded-2xl border border-line bg-white p-6">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-lg font-bold text-brand">{p.n[0]}</span>
                <h3 className="mt-4 text-lg font-bold text-ink">{p.n}</h3>
                <div className="text-sm font-semibold text-brand">{p.r}</div>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
