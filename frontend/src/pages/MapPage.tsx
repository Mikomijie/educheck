import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowRight, SlidersHorizontal } from 'lucide-react'
import { api } from '../lib/api'
import WorldMap, { type Metric } from '../components/WorldMap'
import { Card, ErrorBox, Loading, OldDataTag, PageHeader, RiskBadge } from '../components/ui'
import { NODATA_DARK, RISK, UNSCORED, fmt, learningColor } from '../lib/format'
import { useView } from '../lib/view'

export default function MapPage() {
  const { detailed } = useView()
  const [metric, setMetric] = useState<Metric>('risk')
  const [year, setYear] = useState<number | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const yrs = useQuery({ queryKey: ['years'], queryFn: api.years })
  const md = useQuery({ queryKey: ['map', year], queryFn: () => api.map(year), placeholderData: keepPreviousData })

  const unscorable = useMemo(() => md.data?.unscorable.map((u) => u.code) ?? [], [md.data])
  const rows = useMemo(() => md.data?.countries ?? [], [md.data])

  if (md.isLoading) return <Loading label="Loading the globe" />
  if (md.error || !md.data) return <ErrorBox error={md.error} onRetry={() => md.refetch()} />

  const row = rows.find((r) => r.code === sel)
  const un = md.data.unscorable.find((u) => u.code === sel)

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="World map"
        subtitle="Spin the globe and click any country. Colours show how much learning children are getting."
        right={
          <div className="flex rounded-full border border-line bg-white p-0.5 text-sm font-semibold">
            {[
              { k: 'risk' as Metric, l: 'Level of need' },
              { k: 'learning' as Metric, l: 'Learning years' },
            ].map((o) => (
              <button
                key={o.k}
                onClick={() => setMetric(o.k)}
                className={`rounded-full px-4 py-2 transition ${metric === o.k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
              >
                {o.l}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="relative h-[560px] overflow-hidden rounded-3xl border border-night2 bg-night shadow-xl lg:h-[640px]">
          <WorldMap rows={rows} unscorable={unscorable} metric={metric} selected={sel} onSelect={setSel} spin className="h-full w-full" />
          <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-night2/90 px-3 py-2 text-xs text-white/85">
            {metric === 'risk' ? (
              <div className="flex flex-wrap gap-3">
                {(['urgent', 'support', 'on_track'] as const).map((k) => (
                  <span key={k} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: RISK[k].color }} />
                    {RISK[k].label}
                  </span>
                ))}
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: UNSCORED }} />
                  Not enough data
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: NODATA_DARK }} />
                  No data
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span>Less learning</span>
                <span className="h-2.5 w-28 rounded-full" style={{ background: `linear-gradient(90deg, ${learningColor(3)}, ${learningColor(8)}, ${learningColor(13)})` }} />
                <span>More learning</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <label className="text-sm font-semibold text-ink" htmlFor="yr">
              Which year?
            </label>
            <select id="yr" className="mt-2 w-full" value={year ?? ''} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}>
              <option value="">Latest data for each country</option>
              {yrs.data?.years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-muted">
              {md.data.count} countries shown{detailed ? '. A single year shows only countries measured that year.' : '.'}
            </p>
          </Card>

          <Card className="p-5">
            {row ? (
              <div className="fade-up">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-2xl font-extrabold tracking-tight">{row.country}</h2>
                  <RiskBadge risk={row.risk} />
                </div>
                <div className="mt-1 text-sm text-muted">
                  {row.region}, {row.year} {row.stale && <OldDataTag />}
                </div>
                <div className="mt-4 text-5xl font-extrabold tracking-tight" style={{ color: RISK[row.risk].color }}>
                  {fmt(row.predicted_learning_years)}
                </div>
                <div className="text-sm text-muted">learning years (years of schooling that really count)</div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-soft p-3">
                    <dt className="text-muted">Children out of school</dt>
                    <dd className="text-lg font-bold">{fmt(row.out_of_school_rate, 1, '%')}</dd>
                  </div>
                  <div className="rounded-xl bg-soft p-3">
                    <dt className="text-muted">Teens finishing middle school</dt>
                    <dd className="text-lg font-bold">{fmt(row.completion_rate, 1, '%')}</dd>
                  </div>
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to={`/country/${row.code}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                    Full profile <ArrowRight size={14} />
                  </Link>
                  <Link to={`/simulate?code=${row.code}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink hover:border-brand">
                    <SlidersHorizontal size={14} /> What if?
                  </Link>
                </div>
              </div>
            ) : un ? (
              <div className="fade-up">
                <h2 className="text-2xl font-extrabold tracking-tight">{un.country}</h2>
                <p className="mt-2 rounded-xl bg-unk-soft p-3 text-sm text-ink/80">
                  We cannot assess this country yet because one of the numbers the model needs has not been published. We show what is known instead
                  of guessing.
                </p>
                <Link to={`/country/${un.code}`} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                  See what we know <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="text-sm leading-relaxed text-muted">
                <div className="font-bold text-ink">Click a country</div>
                Its learning level, how many children are out of school, and what could help will appear here.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
