import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, X } from 'lucide-react'
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import { api, type InsightFinding, type InsightGap, type InsightPoint } from '../lib/api'
import { Card, Chip, CountrySearch, ErrorBox, Loading, PageHeader, Reveal } from '../components/ui'
import { fmt } from '../lib/format'
import { useView } from '../lib/view'

type Key = InsightFinding['key']

const COPY: Record<Key, { color: string; headline: string; body: string }> = {
  exclusion: {
    color: '#e5483a',
    headline: 'Where more children are out of school, learning is lower.',
    body: 'Countries with more children out of school get fewer years of schooling that really count. The link is very strong, but a link is not proof that one thing causes the other.',
  },
  retention: {
    color: '#7c5cff',
    headline: 'Getting children in is only half the job.',
    body: 'Where more teens finish middle school, learning is much higher. Keeping children in school matters as much as enrolling them.',
  },
  spending: {
    color: '#e8a317',
    headline: 'More spending does not automatically mean more learning.',
    body: 'The link between education spending and learning is weak. Countries that spend similar shares of their income end up with very different results, so how money is used matters.',
  },
  income: {
    color: '#0f9d6b',
    headline: 'Income matters, but it is not destiny.',
    body: 'Richer countries tend to learn more, yet countries with similar incomes still differ by years. Some do far better than their income suggests.',
  },
}

const AXIS: Record<Key, { domain: [number, number | 'auto']; ticks?: number[]; fmt: (v: number) => string; log?: boolean }> = {
  exclusion: { domain: [0, 'auto'], fmt: (v) => `${v}%` },
  retention: { domain: [0, 100], fmt: (v) => `${v}%` },
  spending: { domain: [0, 'auto'], fmt: (v) => `${v}%` },
  income: { domain: [500, 200000], ticks: [1000, 3000, 10000, 30000, 100000], fmt: (v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`), log: true },
}

const strength = (r: number) => {
  const a = Math.abs(r)
  return a >= 0.7 ? 'Very strong link' : a >= 0.4 ? 'Moderate link' : 'Weak link'
}
const showX = (key: Key, v: number) => (key === 'income' ? `$${Math.round(v).toLocaleString('en-US')}` : `${v.toFixed(1)}%`)
const signed = (r: number) => `${r > 0 ? '+' : '-'}${Math.abs(r).toFixed(2)}`

function Tip({ active, payload, fmtX }: { active?: boolean; payload?: readonly { payload?: unknown }[]; fmtX: (v: number) => string }) {
  const p = payload?.[0]?.payload as InsightPoint | undefined
  if (!active || !p) return null
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-sm shadow-lg">
      <div className="font-bold text-ink">
        {p.country} <span className="font-normal text-muted">({p.year})</span>
      </div>
      <div className="text-muted">{fmtX(p.x)}</div>
      <div className="text-muted">{p.y.toFixed(1)} learning years</div>
    </div>
  )
}

export function FindingCard({ f, index, sel, selName }: { f: InsightFinding; index: number; sel: string | null; selName: string | null }) {
  const { detailed } = useView()
  const c = COPY[f.key]
  const ax = AXIS[f.key]
  const mine = sel ? f.points.filter((p) => p.code === sel) : []
  const latest = mine.length ? mine.reduce((a, b) => (b.year > a.year ? b : a)) : null
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-semibold text-muted">Finding {index + 1}</div>
        <Chip tone="muted">{strength(f.r)}</Chip>
      </div>
      <div className="mt-1 text-5xl font-extrabold tracking-tight" style={{ color: c.color }}>
        {signed(f.r)}
      </div>
      <h2 className="mt-2 text-xl font-bold leading-snug">{c.headline}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{c.body}</p>

      <div className="mt-4 h-[290px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ left: -8, right: 12, top: 8, bottom: 4 }}>
            <CartesianGrid stroke="#e2e8f0" />
            <XAxis
              type="number"
              dataKey="x"
              scale={ax.log ? 'log' : 'auto'}
              domain={ax.domain}
              ticks={ax.ticks}
              allowDataOverflow
              tickFormatter={ax.fmt}
              tick={{ fill: '#5b6b82', fontSize: 12 }}
            />
            <YAxis type="number" dataKey="y" domain={[0, 14]} ticks={[0, 2, 4, 6, 8, 10, 12, 14]} tick={{ fill: '#5b6b82', fontSize: 12 }} />
            <ZAxis range={[34, 34]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={(p) => <Tip active={p.active} payload={p.payload} fmtX={(v) => `${f.label}: ${ax.fmt(v)}`} />} />
            <Scatter data={f.points} fill={c.color} fillOpacity={0.5} isAnimationActive={false} />
            {mine.length > 0 && (
              <Scatter
                data={mine} isAnimationActive={false}
                shape={(p: unknown) => {
                  const { cx, cy } = p as { cx: number; cy: number }
                  return <circle cx={cx} cy={cy} r={7} fill="#0b1b33" stroke="#ffffff" strokeWidth={2} />
                }}
              />
            )}
            <ReferenceLine
              segment={[
                { x: f.line.x0, y: f.line.y0 },
                { x: f.line.x1, y: f.line.y1 },
              ]}
              stroke="#0b1b33"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      {sel && (
        <p className="mt-2 rounded-lg bg-soft px-3 py-2 text-sm text-ink/80">
          {latest ? (
            <>
              <strong>{selName ?? sel}</strong> ({latest.year}): {showX(f.key, latest.x)}, {latest.y.toFixed(1)} learning years.
            </>
          ) : (
            <>
              <strong>{selName ?? sel}</strong> has no point on this chart because one of the two numbers is missing.
            </>
          )}
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Across: {f.label.toLowerCase()}. Up: learning years. Each dot is one country in one year. The dashed line is the overall trend.
        {detailed && ` ${f.n} records from ${f.countries} countries. Correlation r = ${f.r} (Pearson), using every year where both numbers exist.`}
      </p>
    </Card>
  )
}

function GapList({ title, rows, color, max }: { title: string; rows: InsightGap[]; color: string; max: number }) {
  return (
    <Card className="p-5">
      <div className="mb-3 font-bold" style={{ color }}>
        {title}
      </div>
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.code}>
            <Link to={`/country/${r.code}`} className="block py-3 hover:bg-soft">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{r.country}</span>
                <span className="text-sm font-bold" style={{ color }}>
                  {r.gap > 0 ? '+' : '-'}
                  {Math.abs(r.gap).toFixed(1)} years
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-soft">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, (Math.abs(r.gap) / max) * 100)}%`, background: color }} />
              </div>
              <div className="mt-1 text-xs text-muted">
                {fmt(r.observed)} measured, {fmt(r.expected)} expected from income
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function Insights() {
  const { detailed } = useView()
  const q = useQuery({ queryKey: ['insights'], queryFn: api.insights })
  const names = useQuery({ queryKey: ['countries'], queryFn: api.countries, staleTime: Infinity })
  const [sel, setSel] = useState<string | null>(null)
  const selName = sel ? (names.data?.find((c) => c.code === sel)?.country ?? null) : null
  if (q.isLoading) return <Loading label="Looking for patterns" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />
  const d = q.data
  const maxGap = Math.max(...d.income.better.map((r) => Math.abs(r.gap)), ...d.income.worse.map((r) => Math.abs(r.gap)))

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="What the data shows"
        subtitle="Four patterns we found when we lined up the datasets. They show what goes together, not what causes what."
      />

      <Card className="mb-6 flex flex-wrap items-center gap-3 p-4">
        <span className="text-sm font-semibold">See where a country sits on all four charts:</span>
        <CountrySearch onPick={setSel} placeholder="Type a country, like Niger" className="w-64" />
        {sel && (
          <button
            onClick={() => setSel(null)}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            {selName ?? sel} <X size={14} />
          </button>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {d.findings.map((f, i) => (
          <Reveal key={f.key} delay={i % 2 === 0 ? 0 : 120}>
            <FindingCard f={f} index={i} sel={sel} selName={selName} />
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold tracking-tight">Income is not destiny</h2>
          <p className="mt-1 max-w-3xl text-muted">
            In {d.income.year}, across {d.income.n} countries, some learned far more than their income would suggest, and some far less. Expected learning here
            comes from income alone.
          </p>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <GapList title="Learning more than income suggests" rows={d.income.better} color="#0f9d6b" max={maxGap} />
            <GapList title="Learning less than income suggests" rows={d.income.worse} color="#e5483a" max={maxGap} />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold tracking-tight">High spending, weak learning</h2>
          <p className="mt-1 max-w-3xl text-muted">
            In {d.spending.year}, these countries were among the highest on education spending compared with how little children learned. Worth a closer
            look.
          </p>
          <Card className="mt-5 p-5">
            <ul className="divide-y divide-line">
              {d.spending.rows.map((r) => (
                <li key={r.code}>
                  <Link to={`/country/${r.code}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-soft">
                    <span className="font-semibold">{r.country}</span>
                    <span className="text-sm text-muted">
                      Spends {r.spend}% of income on education, children get {r.learning.toFixed(1)} learning years
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-xl bg-warn-soft p-3 text-sm text-[#8a5a00]">
              A screening list, not proof of waste. High spending next to weak learning is a reason to ask questions, not an answer.
              {detailed && ` Ranked by spending percentile minus learning percentile among ${d.spending.n} countries.`}
            </p>
          </Card>
        </section>
      </Reveal>

      <Reveal>
        <Card className="mt-14 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <div className="text-lg font-bold">From patterns to action</div>
            <p className="mt-1 text-sm text-muted">See which countries need help first, explore the map, or ask the AI a question in plain words.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { to: '/priority', l: 'Who needs help first' },
              { to: '/map', l: 'World map' },
              { to: '/ask', l: 'Ask the AI' },
            ].map((b) => (
              <Link key={b.to} to={b.to} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                {b.l} <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </Card>
      </Reveal>
    </div>
  )
}
