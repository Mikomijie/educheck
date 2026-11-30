import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { FindingCard } from '../pages/Insights'
import { Reveal } from './ui'

export default function AnalyticsSection() {
  const q = useQuery({ queryKey: ['insights'], queryFn: api.insights })
  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-brand">Evidence first</div>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">What the data shows</h2>
            <p className="mt-2 max-w-2xl text-muted">
              Four patterns we found by lining up the datasets. Every chart is live, and each dot is one country in one year. They show what goes together, not
              what causes what.
            </p>
          </div>
          <Link to="/insights" className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark">
            Explore all the analytics <ArrowRight size={16} />
          </Link>
        </div>
      </Reveal>
      {q.data ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {q.data.findings.map((f, i) => (
            <Reveal key={f.key} delay={i % 2 === 0 ? 0 : 120}>
              <FindingCard f={f} index={i} sel={null} selName={null} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid h-64 place-items-center rounded-2xl border border-line bg-white text-sm text-muted">
          {q.error ? 'The charts could not load right now. Open the Insights page to try again.' : 'Loading the charts'}
        </div>
      )}
    </section>
  )
}
