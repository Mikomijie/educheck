import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { FileText, Printer, SlidersHorizontal } from 'lucide-react'
import { api, ApiError, type Country, type Risk, type Scenario, type SeriesPoint } from '../lib/api'
import { Card, Chip, ErrorBox, Loading, Markdown, OldDataTag, RiskBadge } from '../components/ui'
import { RISK, fmt, money } from '../lib/format'
import { useView } from '../lib/view'

type Key = keyof SeriesPoint
const TABS: { k: string; label: string; lines: { key: Key; name: string; color: string }[] }[] = [
  {
    k: 'learning',
    label: 'Learning years',
    lines: [
      { key: 'predicted', name: 'Expected from the model', color: '#0f9d6b' },
      { key: 'observed', name: 'Measured', color: '#0b1b33' },
    ],
  },
  { k: 'oos', label: 'Children out of school', lines: [{ key: 'out_of_school', name: 'Out of school (%)', color: '#e5483a' }] },
  { k: 'completion', label: 'Teens finishing middle school', lines: [{ key: 'completion', name: 'Finishing middle school (%)', color: '#0f9d6b' }] },
  { k: 'gdp', label: 'Income per person', lines: [{ key: 'gdp', name: 'Income per person (US$)', color: '#7c5cff' }] },
  { k: 'spend', label: 'Education spending', lines: [{ key: 'spend_pct_gdp', name: 'Government spending on education (% of income)', color: '#e8a317' }] },
  { k: 'teachers', label: 'Pupils per teacher', lines: [{ key: 'pupils_per_teacher', name: 'Pupils per qualified teacher', color: '#2b7de9' }] },
  { k: 'internet', label: 'School internet', lines: [{ key: 'internet_pct', name: 'Schools with internet (%)', color: '#0b1b33' }] },
]

const ROUGH: Record<string, { lo: number; hi: number; label: string; range: string; call: (code: string, v: number) => Promise<Scenario> }> = {
  'out-of-school rate': {
    lo: 5,
    hi: 50,
    label: 'out-of-school rate',
    range: 'anywhere from 5% to 50%',
    call: (code, v) => api.scenario({ code, out_of_school: v }),
  },
  'middle-school completion': {
    lo: 20,
    hi: 90,
    label: 'middle-school completion rate',
    range: 'anywhere from 20% to 90%',
    call: (code, v) => api.scenario({ code, completion: v }),
  },
  'income per person': {
    lo: 0.5,
    hi: 2,
    label: 'income per person',
    range: 'anywhere from half to double the typical level for its region',
    call: (code, v) => api.scenario({ code, gdp_multiplier: v }),
  },
}

function RoughEstimate({ c }: { c: Country }) {
  const cfg = c.missing_inputs.length === 1 ? ROUGH[c.missing_inputs[0]] : undefined
  const low = useQuery({ queryKey: ['rough', c.code, 'lo'], queryFn: () => cfg!.call(c.code, cfg!.lo), enabled: !!cfg })
  const high = useQuery({ queryKey: ['rough', c.code, 'hi'], queryFn: () => cfg!.call(c.code, cfg!.hi), enabled: !!cfg })
  if (!cfg || !low.data || !high.data) return null

  const a = low.data.scenario
  const b = high.data.scenario
  const lo = Math.min(a.learning_years, b.learning_years)
  const hi = Math.max(a.learning_years, b.learning_years)
  const sameGroup = a.risk === b.risk
  const measured = c.known_figures?.observed_learning_years

  return (
    <Card className="mt-6 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold">A rough estimate, not an official score</h2>
        <Chip tone="unk">Uses an assumption</Chip>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/85">
        The {cfg.label} for {c.country} has not been published, so we cannot score it. To see whether that matters, we tried it {cfg.range}.{' '}
        {fmt(lo) === fmt(hi) ? (
          <>
            Learning would land at about <strong>{fmt(lo)}</strong> learning years
          </>
        ) : (
          <>
            Learning would land between <strong>{fmt(lo)}</strong> and <strong>{fmt(hi)}</strong> learning years
          </>
        )}
        {sameGroup ? `, which is in the "${RISK[a.risk as Risk].label}" group either way.` : ', so the group it falls in depends on the missing number.'}
      </p>
      {measured && (
        <p className="mt-2 text-sm text-muted">
          For comparison, surveys measured {fmt(measured.value)} learning years in {measured.year}.
        </p>
      )}
      <p className="mt-2 text-xs text-muted">This is a what-if with an assumed number. Treat it as a guide, not a finding.</p>
    </Card>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-soft p-4">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-0.5 text-2xl font-extrabold tracking-tight">{value}</div>
      {sub && <div className="text-xs text-muted">{sub}</div>}
    </div>
  )
}

export default function CountryPage() {
  const { code = '' } = useParams()
  const { detailed } = useView()
  const [tab, setTab] = useState('learning')
  const [brief, setBrief] = useState<{ loading: boolean; text?: string; error?: string }>({ loading: false })
  const q = useQuery({ queryKey: ['country', code], queryFn: () => api.country(code) })

  async function makeBrief() {
    setBrief({ loading: true })
    try {
      const b = await api.brief(code)
      setBrief({ loading: false, text: b.brief })
    } catch (e) {
      setBrief({ loading: false, error: e instanceof ApiError ? e.message : 'Could not write the brief.' })
    }
  }

  if (q.isLoading) return <Loading label="Loading country" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />
  const c = q.data
  const l = c.latest
  const tabs = TABS.filter((t) => ['learning', 'oos', 'completion', 'gdp'].includes(t.k) || c.series.filter((p) => t.lines.some((ln) => p[ln.key] !== null)).length >= 2)
  const tabDef = tabs.find((t) => t.k === tab) ?? TABS[0]
  const data = c.series.filter((p) => tabDef.lines.some((ln) => p[ln.key] !== null))

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-2 text-sm text-muted">
        <Link to="/map" className="hover:text-brand">
          World map
        </Link>{' '}
        / {c.region}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-extrabold tracking-tight">{c.country}</h1>
          {l ? <RiskBadge risk={l.risk} /> : <Chip tone="unk">Not enough data to assess</Chip>}
          {l?.stale && <OldDataTag />}
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Link to={`/simulate?code=${c.code}`} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            <SlidersHorizontal size={15} /> Try a what-if
          </Link>
          <button onClick={makeBrief} disabled={brief.loading} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand disabled:opacity-60">
            <FileText size={15} /> {brief.loading ? 'Writing the brief' : 'Brief for the Minister'}
          </button>
        </div>
      </div>

      {c.status === 'not_scorable' && (
        <Card className="mt-6 border-unk/30 bg-unk-soft p-6">
          <div className="text-lg font-bold">We cannot assess {c.country} yet</div>
          <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{c.reason}</p>
          <p className="mt-2 text-sm text-muted">We show what is known instead of guessing. You can still try a what-if, using clearly marked assumptions for the missing numbers.</p>
          {c.known_figures && (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {c.known_figures.observed_learning_years && (
                <Stat label="Learning years (measured)" value={fmt(c.known_figures.observed_learning_years.value)} sub={`${c.known_figures.observed_learning_years.year}`} />
              )}
              {c.known_figures.pupils_per_teacher && (
                <Stat label="Pupils per qualified teacher" value={fmt(c.known_figures.pupils_per_teacher.value)} sub={`${c.known_figures.pupils_per_teacher.year}`} />
              )}
              {c.known_figures.spend_pct_gdp && (
                <Stat label="Spending on education" value={fmt(c.known_figures.spend_pct_gdp.value, 2, '% of income')} sub={`${c.known_figures.spend_pct_gdp.year}`} />
              )}
            </div>
          )}
        </Card>
      )}

      {c.status === 'not_scorable' && <RoughEstimate c={c} />}

      {l && (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Learning years" value={fmt(l.predicted_learning_years)} sub={`years of schooling that really count, ${l.year}`} />
          <Stat label="Children out of school" value={fmt(l.out_of_school_rate, 1, '%')} sub={`${l.year}`} />
          <Stat label="Teens finishing middle school" value={fmt(l.completion_rate, 1, '%')} sub={`${l.year}`} />
          <Stat label="Income per person" value={money(l.gdp_per_capita_ppp)} sub={`${l.year}`} />
          {detailed && (
            <>
              <Stat label="Measured learning years" value={fmt(l.observed_learning_years)} sub="from surveys, where available" />
              <Stat label="Pupils per qualified teacher" value={fmt(l.pupils_per_teacher)} sub={l.pupils_per_teacher_year ? `${l.pupils_per_teacher_year}` : undefined} />
              <Stat label="Spending on education" value={fmt(l.spend_pct_gdp, 2, '%')} sub="of national income" />
              <Stat label="Schools with internet" value={fmt(l.internet_pct, 0, '%')} />
            </>
          )}
        </section>
      )}

      {l && (
        <Card className="mt-6 p-6">
          <div className="font-bold">What could help</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {l.actions.map((a) => (
              <Chip key={a}>{a}</Chip>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{l.materials_hint}.</p>
          <p className="mt-1 text-xs text-muted">These are simple rules of thumb based on the numbers above, not model predictions.</p>
        </Card>
      )}

      <Card className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">How it has changed</h2>
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.k}
                onClick={() => setTab(t.k)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${tab === t.k ? 'bg-ink text-white' : 'bg-soft text-muted hover:text-ink'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {data.length < 2 ? (
          <p className="py-16 text-center text-sm text-muted">Not enough years of data to draw a trend for this measure.</p>
        ) : (
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: '#5b6b82', fontSize: 12 }} />
                <YAxis tick={{ fill: '#5b6b82', fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip />
                {tabDef.lines.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
                {tabDef.lines.map((ln) => (
                  <Line key={ln.key} type="monotone" dataKey={ln.key} name={ln.name} stroke={ln.color} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {(brief.text || brief.error || brief.loading) && (
        <Card className="mt-6 p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Brief for the Minister of Education</h2>
            {brief.text && (
              <button onClick={() => window.print()} className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                <Printer size={15} /> Print
              </button>
            )}
          </div>
          {brief.loading && <div className="text-sm text-muted">Writing a one-page brief from this country's data only</div>}
          {brief.error && <div className="rounded-xl bg-warn-soft p-3 text-sm text-[#8a5a00]">{brief.error}</div>}
          {brief.text && <Markdown text={brief.text} />}
        </Card>
      )}
    </div>
  )
}
