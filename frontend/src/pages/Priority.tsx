import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, type Weights } from '../lib/api'
import { Bar, Card, Chip, ErrorBox, Loading, OldDataTag, PageHeader, RiskBadge } from '../components/ui'
import { RISK } from '../lib/format'
import { useView } from '../lib/view'

const PRESETS: { label: string; w: Weights }[] = [
  { label: 'Balanced', w: { learning: 0.4, exclusion: 0.25, retention: 0.25, resources: 0.1 } },
  { label: 'Children not in school', w: { learning: 0.1, exclusion: 0.7, retention: 0.1, resources: 0.1 } },
  { label: 'Teens dropping out', w: { learning: 0.1, exclusion: 0.1, retention: 0.7, resources: 0.1 } },
  { label: 'Low learning', w: { learning: 0.7, exclusion: 0.1, retention: 0.1, resources: 0.1 } },
]

const FACTORS: { k: keyof Weights; label: string; hint: string; color: string }[] = [
  { k: 'learning', label: 'Low learning', hint: 'Few years of schooling that really count', color: '#e5483a' },
  { k: 'exclusion', label: 'Children out of school', hint: 'Many children not enrolled', color: '#e8a317' },
  { k: 'retention', label: 'Teens leaving early', hint: 'Few teens finish middle school', color: '#7c5cff' },
  { k: 'resources', label: 'Scarce resources', hint: 'Crowded classrooms, low spending', color: '#0f9d6b' },
]

export default function Priority() {
  const { detailed } = useView()
  const [w, setW] = useState<Weights>(PRESETS[0].w)
  const [dw, setDw] = useState<Weights>(PRESETS[0].w)
  const [region, setRegion] = useState('')
  const [hideOld, setHideOld] = useState(false)
  const [search, setSearch] = useState('')
  const [all, setAll] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDw(w), 250)
    return () => clearTimeout(t)
  }, [w])

  const regions = useQuery({ queryKey: ['regions'], queryFn: api.regions })
  const q = useQuery({
    queryKey: ['priority', dw, region, hideOld],
    queryFn: () => api.priority(dw, region || undefined, !hideOld),
    placeholderData: keepPreviousData,
  })

  if (q.isLoading) return <Loading label="Ranking countries" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />

  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1
  const needle = search.trim().toLowerCase()
  const list = q.data.countries.filter((c) => !needle || c.country.toLowerCase().includes(needle))
  const shown = all || needle ? list : list.slice(0, 40)

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="Who needs help first"
        subtitle="Every country gets a score from 0 to 100. Decide what matters most to you and the ranking updates instantly."
      />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <div className="font-bold">What matters most?</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.label} onClick={() => setW(p.w)} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium hover:border-brand">
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-5 space-y-5">
              {FACTORS.map((f) => (
                <div key={f.k}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold">{f.label}</span>
                    <span className="text-sm font-bold" style={{ color: f.color }}>
                      {Math.round((w[f.k] / total) * 100)}%
                    </span>
                  </div>
                  <div className="mb-1.5 text-xs text-muted">{f.hint}</div>
                  <input type="range" min={0} max={1} step={0.05} value={w[f.k]} onChange={(e) => setW({ ...w, [f.k]: Number(e.target.value) })} />
                </div>
              ))}
            </div>
          </Card>
          <Card className="space-y-3 p-5">
            <select className="w-full" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">All regions</option>
              {regions.data?.regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input type="search" placeholder="Search a country" className="w-full" value={search} onChange={(e) => setSearch(e.target.value)} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={hideOld} onChange={(e) => setHideOld(e.target.checked)} /> Hide countries with old data (before 2010)
            </label>
          </Card>
        </div>

        <div>
          <div className="mb-3 text-sm text-muted">{list.length} countries ranked</div>
          <ol className="space-y-3">
            {shown.map((c) => (
              <li key={c.code}>
                <Card className="p-4 transition hover:border-brand">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="w-8 text-lg font-extrabold text-muted">{c.rank}</span>
                    <div className="min-w-[160px] flex-1">
                      <Link to={`/country/${c.code}`} className="text-lg font-bold hover:text-brand">
                        {c.country}
                      </Link>
                      <div className="text-xs text-muted">
                        {c.region}, {c.year} {c.stale && <OldDataTag />}
                      </div>
                    </div>
                    <RiskBadge risk={c.risk} />
                    <div className="w-40">
                      <div className="mb-1 flex justify-between text-xs text-muted">
                        <span>Need score</span>
                        <span className="font-bold" style={{ color: RISK[c.risk].color }}>
                          {c.priority_score.toFixed(0)}
                        </span>
                      </div>
                      <Bar value={c.priority_score} color={RISK[c.risk].color} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {c.actions.map((a) => (
                      <Chip key={a}>{a}</Chip>
                    ))}
                    {c.resources_missing && <Chip tone="muted">No resources data</Chip>}
                  </div>
                  {detailed && (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {FACTORS.map((f) => (
                        <div key={f.k}>
                          <div className="text-xs text-muted">{f.label}</div>
                          <Bar value={c.components[f.k] ?? 0} color={f.color} height={6} />
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ol>
          {!all && !needle && list.length > 40 && (
            <button onClick={() => setAll(true)} className="mt-4 w-full rounded-xl border border-line bg-white py-3 text-sm font-semibold hover:border-brand">
              Show all {list.length} countries
            </button>
          )}
          <p className="mt-4 text-xs text-muted">The help tags are simple rules of thumb based on the numbers, not model predictions.</p>
        </div>
      </div>
    </div>
  )
}
