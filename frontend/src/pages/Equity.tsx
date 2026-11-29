import { useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, type GpiRow } from '../lib/api'
import { Card, ErrorBox, Kpi, Loading, OldDataTag, PageHeader } from '../components/ui'
import { LEVEL_LABELS } from '../lib/format'
import { useView } from '../lib/view'

function List({ title, rows, tone }: { title: string; rows: GpiRow[]; tone: string }) {
  return (
    <Card className="p-5">
      <div className="mb-3 font-bold" style={{ color: tone }}>
        {title}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No countries in this group for the choice you made.</p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((r) => {
            const behind = r.gpi < 1 ? 'girls' : 'boys'
            const per100 = r.gpi < 1 ? Math.round(r.gpi * 100) : Math.round(100 / r.gpi)
            return (
              <li key={r.code}>
                <Link to={`/country/${r.code}`} className="flex items-center justify-between gap-3 py-3 hover:bg-soft">
                  <span>
                    <span className="font-semibold">{r.country}</span>
                    <span className="ml-2 text-xs text-muted">{r.year}</span> {r.year < 2010 && <OldDataTag />}
                    <span className="block text-sm text-muted">
                      For every 100 {behind === 'girls' ? 'boys' : 'girls'} enrolled, {per100} {behind}
                    </span>
                  </span>
                  <span className="text-right text-sm text-muted">
                    <span className="block">Girls {r.female.toFixed(0)}%</span>
                    <span className="block">Boys {r.male.toFixed(0)}%</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

export default function Equity() {
  const { detailed } = useView()
  const [level, setLevel] = useState('secondary')
  const [region, setRegion] = useState('')
  const regions = useQuery({ queryKey: ['regions'], queryFn: api.regions })
  const q = useQuery({ queryKey: ['equity', level, region], queryFn: () => api.equity(level, region || undefined), placeholderData: keepPreviousData })

  if (q.isLoading) return <Loading label="Comparing girls and boys" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />
  const e = q.data

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="Girls and boys"
        subtitle="Where one group is being left behind in school. We compare the share of girls enrolled with the share of boys enrolled."
        right={
          <select value={region} onChange={(ev) => setRegion(ev.target.value)} className="w-60">
            <option value="">All regions</option>
            {regions.data?.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {Object.entries(LEVEL_LABELS).map(([k, l]) => (
          <button
            key={k}
            onClick={() => setLevel(k)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${level === k ? 'bg-ink text-white' : 'border border-line bg-white text-muted hover:text-ink'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {!e.available ? (
        <Card className="p-8 text-center text-muted">Girls and boys data is not available.</Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Kpi label="Girls are behind" value={e.girls_behind ?? 0} tone="urgent" hint={`of ${e.countries} countries`} />
            <Kpi label="About equal" value={e.at_parity ?? 0} tone="brand" hint="within 3% of each other" />
            <Kpi label="Boys are behind" value={e.boys_behind ?? 0} tone="warn" hint={`of ${e.countries} countries`} />
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <List title="Girls furthest behind" rows={e.lowest_girls_gpi ?? []} tone="#e5483a" />
            <List title="Boys furthest behind" rows={e.lowest_boys_gpi ?? []} tone="#e8a317" />
          </div>
          {detailed && e.note && <p className="mt-4 text-xs text-muted">{e.note}</p>}
        </>
      )}
    </div>
  )
}
