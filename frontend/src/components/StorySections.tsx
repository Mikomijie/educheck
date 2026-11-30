import { Link } from 'react-router-dom'
import { ArrowRight, Database, Layers, Link2, ShieldCheck } from 'lucide-react'
import { Reveal } from './ui'

export function ApproachSection() {
  const steps = [
    { icon: Database, t: 'Four datasets, one question', d: 'We started from the four datasets we were given and asked one thing: which children are in school but still not learning?' },
    { icon: Link2, t: 'No shared country and year', d: '134 countries appear in all four, but no country-year is in all four. So we joined data only where the evidence really matched.' },
    { icon: Layers, t: 'Six extra angles', d: 'Exclusion, teens finishing middle school, qualified teachers, education spending, digital readiness and economic capacity.' },
    { icon: ShieldCheck, t: 'Patterns, not proof', d: 'Every pattern is shown with its year. We say what goes together, never what causes what.' },
  ]
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <div className="text-sm font-semibold uppercase tracking-wide text-brand">Our approach</div>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">How we investigated</h2>
          <p className="mt-2 max-w-2xl text-muted">Evidence first, then insight, then prediction, then action.</p>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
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

export function PredictionSection() {
  const facts = [
    { v: '313', l: 'country-year observations from 121 countries' },
    { v: '96 / 25', l: 'countries to learn from / countries it never saw' },
    { v: '0.65 yrs', l: 'typical error on unseen countries (about 8 months)' },
    { v: '3', l: 'inputs: income, teens finishing middle school, out-of-school rate' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <Reveal>
        <div className="text-sm font-semibold uppercase tracking-wide text-brand">Then prediction</div>
        <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">From evidence to prediction</h2>
        <p className="mt-2 max-w-2xl text-muted">
          The patterns above feed a model that estimates how many years of schooling really count in a country. We compared a Random Forest with a simple
          average, a linear model and Ridge, and kept the one that did best on countries it had never seen.
        </p>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map((f, i) => (
          <Reveal key={f.v} delay={i * 70}>
            <div className="h-full rounded-2xl border border-line bg-white p-6">
              <div className="text-3xl font-extrabold tracking-tight text-brand">{f.v}</div>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.l}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6">
        <p className="max-w-3xl text-sm text-muted">
          It is an estimate, not a score. When a country lacks the data, we say so instead of guessing.{' '}
          <Link to="/method" className="inline-flex items-center gap-1 font-semibold text-ink hover:text-brand">
            How it works <ArrowRight size={14} />
          </Link>
        </p>
      </Reveal>
    </section>
  )
}
