import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ArrowRight, BarChart3, CircleHelp, SlidersHorizontal } from 'lucide-react'
import { Bar as RBar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api, type Insight } from '../lib/api'
import { Card, Chip, ErrorBox, Kpi, Loading, OldDataTag, PageHeader, RiskBadge } from '../components/ui'
import { RISK, fmt } from '../lib/format'
import { useView } from '../lib/view'

const INSIGHT_ICON: Record<Insight['kind'], typeof BarChart3> = {
  pattern: BarChart3,
  scenario: SlidersHorizontal,
  gap: CircleHelp,
  caution: AlertTriangle,
}
const INSIGHT_LINK: Record<Insight['kind'], string> = {
  pattern: '/map',
  scenario: '/simulate?code=NER',
  gap: '/country/NGA',
  caution: '/method',
}

export default function Dashboard() {
  const { detailed } = useView()
  const ov = useQuery({ queryKey: ['overview'], queryFn: api.overview })
  const perf = useQuery({ queryKey: ['perf', 5], queryFn: () => api.performance(5) })

  if (ov.isLoading) return <Loading label="Loading the dashboard" />
  if (ov.error || !ov.data) return <ErrorBox error={ov.error} onRetry={() => ov.refetch()} />
  const o = ov.data
  const ssaUrgent = o.by_region['Sub-Saharan Africa']?.urgent ?? 0

  const regionData = Object.entries(o.by_region)
    .map(([region, v]) => ({
      region,
      'Needs urgent help': v.urgent,
      'Needs support': v.support,
      'On track': v.on_track,
    }))
    .sort((a, b) => b['Needs urgent help'] - a['Needs urgent help'])

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="Where learning is falling behind"
        subtitle="A plain-language view of 166 countries: who needs help, how much, and where to look first."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="Countries we can assess" value={o.countries_scored} hint={`out of ${o.countries_in_data} places in the data`} />
        <Kpi label="Need urgent help" value={o.by_risk.urgent} tone="urgent" hint={`${o.by_risk.support} more need support`} />
        <Kpi label="In Sub-Saharan Africa" value={ssaUrgent} tone="warn" hint={`of the ${o.by_risk.urgent} needing urgent help`} />
        <Kpi
          label="Typical error"
          value="9 months"
          tone="brand"
          hint={
            detailed
              ? `Tested on ${o.model.held_out_countries} unseen countries: R2 ${o.model.held_out_r2}, error ${o.model.held_out_mae_years} years`
              : 'on countries the model had never seen'
          }
        />
      </div>

      <section className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {o.insights.map((i) => {
          const Icon = INSIGHT_ICON[i.kind]
          return (
            <Link key={i.title} to={INSIGHT_LINK[i.kind]} className="group">
              <Card className="h-full p-5 transition group-hover:-translate-y-1 group-hover:border-brand group-hover:shadow-lg">
                <Icon size={20} className={i.kind === 'caution' ? 'text-warn' : i.kind === 'gap' ? 'text-unk' : 'text-brand'} />
                <div className="mt-3 font-bold leading-snug text-ink">{i.title}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{i.body}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                  Look closer <ArrowRight size={14} />
                </span>
              </Card>
            </Link>
          )
        })}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <h2 className="text-xl font-bold">How each region is doing</h2>
          <p className="mb-4 text-sm text-muted">Number of countries by level of need.</p>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fill: '#5b6b82', fontSize: 12 }} />
                <YAxis type="category" dataKey="region" width={185} tick={{ fill: '#0b1b33', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <RBar dataKey="Needs urgent help" stackId="a" fill={RISK.urgent.color} />
                <RBar dataKey="Needs support" stackId="a" fill={RISK.support.color} />
                <RBar dataKey="On track" stackId="a" fill={RISK.on_track.color} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Help first</h2>
            <Link to="/priority" className="text-sm font-semibold text-brand">
              See all
            </Link>
          </div>
          <p className="mb-3 text-sm text-muted">The 10 countries with the greatest need right now. Countries with data older than 2010 are left out here.</p>
          <ol className="divide-y divide-line">
            {o.top_priority.map((c) => (
              <li key={c.code}>
                <Link to={`/country/${c.code}`} className="flex items-center gap-3 py-2.5 hover:bg-soft">
                  <span className="w-6 text-sm font-bold text-muted">{c.rank}</span>
                  <span className="flex-1">
                    <span className="font-semibold">{c.country}</span>
                    <span className="ml-2 text-xs text-muted">
                      {c.year} {c.stale && <OldDataTag />}
                    </span>
                  </span>
                  <span className="text-sm font-bold" style={{ color: RISK[c.risk].color }}>
                    {c.priority_score.toFixed(0)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      {perf.data && (
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold">Doing better, and worse, than expected</h2>
            <Chip tone="warn">Preview</Chip>
          </div>
          <p className="mb-4 max-w-3xl text-sm text-muted">
            Countries whose real learning is above or below what their income and schooling would suggest. Learning years are years of schooling
            that really count.
          </p>
          {detailed && <p className="mb-4 max-w-3xl rounded-xl bg-warn-soft p-3 text-sm text-[#8a5a00]">{perf.data.basis}</p>}
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { title: 'Doing better than expected', rows: perf.data.doing_better, color: RISK.on_track.color },
              { title: 'Further behind than expected', rows: perf.data.doing_worse, color: RISK.urgent.color },
            ].map((g) => (
              <Card key={g.title} className="p-5">
                <div className="mb-2 font-bold" style={{ color: g.color }}>
                  {g.title}
                </div>
                <ul className="divide-y divide-line">
                  {g.rows.map((r) => (
                    <li key={r.code}>
                      <Link to={`/country/${r.code}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-soft">
                        <span>
                          <span className="font-semibold">{r.country}</span>
                          <span className="ml-2 text-xs text-muted">{r.year}</span>
                        </span>
                        <span className="text-sm text-muted">
                          {fmt(r.observed)} real vs {fmt(r.expected)} expected
                          <span className="ml-2 font-bold" style={{ color: g.color }}>
                            {r.gap > 0 ? '+' : ''}
                            {r.gap.toFixed(1)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <div className="font-bold">What does "needs urgent help" mean?</div>
            <p className="mt-1 text-sm text-muted">
              Fewer than {o.cutoffs.urgent_below.toFixed(1)} learning years. "Needs support" is under {o.cutoffs.support_below.toFixed(1)}.
              Learning years are years of schooling that really count.
            </p>
          </div>
          <div className="flex gap-2">
            {(['urgent', 'support', 'on_track'] as const).map((k) => (
              <RiskBadge key={k} risk={k} />
            ))}
          </div>
        </Card>
      </section>
    </div>
  )
}
