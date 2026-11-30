import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle } from 'lucide-react'
import { api, type Risk } from '../lib/api'
import { Card, CountrySearch, ErrorBox, PageHeader, RiskBadge } from '../components/ui'
import { RISK, durationText, fmt, signedDuration } from '../lib/format'
import { useView } from '../lib/view'

interface Vals {
  oos: number
  comp: number
  mult: number
}

const PLAIN: Record<string, string> = {
  out_of_school: 'children out of school',
  completion: 'teens finishing middle school',
  gdp: 'income per person',
}

function ScaleBar({ today, now, urgent, support }: { today: number; now: number; urgent: number; support: number }) {
  const max = 14
  const pos = (v: number) => `${Math.min(100, Math.max(0, (v / max) * 100))}%`
  return (
    <div className="mt-6">
      <div className="relative h-3 overflow-visible rounded-full" style={{ background: `linear-gradient(90deg, ${RISK.urgent.color} ${(urgent / max) * 100}%, ${RISK.support.color} ${(urgent / max) * 100}%, ${RISK.support.color} ${(support / max) * 100}%, ${RISK.on_track.color} ${(support / max) * 100}%)` }}>
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ink bg-white transition-all duration-500" style={{ left: pos(today) }} title="Today" />
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-ink shadow transition-all duration-500" style={{ left: pos(now) }} title="With your changes" />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>0 learning years</span>
        <span>14</span>
      </div>
      <div className="mt-2 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-ink bg-white" /> Today
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-ink" /> With your changes
        </span>
      </div>
    </div>
  )
}

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  fmtv,
  base,
  onChange,
}: {
  label: string
  hint: string
  value: number
  min: number
  max: number
  step: number
  fmtv: (v: number) => string
  base: string
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label className="font-semibold">{label}</label>
        <span className="text-2xl font-extrabold tracking-tight text-brand">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wide text-muted">Your try</span>
          {fmtv(value)}
        </span>
      </div>
      <p className="mb-3 text-sm text-muted">{hint}</p>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="mt-1 text-sm text-muted">
        Today: <strong className="text-ink">{base}</strong>
      </div>
    </div>
  )
}

export default function Simulator() {
  const { detailed } = useView()
  const [params, setParams] = useSearchParams()
  const code = params.get('code') ?? 'NER'
  const [vals, setVals] = useState<Vals | null>(null)
  const [debounced, setDebounced] = useState<Vals | null>(null)

  const ov = useQuery({ queryKey: ['overview'], queryFn: api.overview })
  const country = useQuery({ queryKey: ['country', code], queryFn: () => api.country(code) })

  useEffect(() => {
    const d = country.data?.defaults
    if (d) {
      const v = { oos: d.out_of_school.value, comp: d.completion.value, mult: 1 }
      setVals(v)
      setDebounced(v)
    }
  }, [country.data])

  useEffect(() => {
    const t = setTimeout(() => setDebounced(vals), 180)
    return () => clearTimeout(t)
  }, [vals])

  const scen = useQuery({
    queryKey: ['scenario', code, debounced],
    queryFn: () =>
      api.scenario({
        code,
        out_of_school: debounced!.oos,
        completion: debounced!.comp,
        gdp_multiplier: debounced!.mult !== 1 ? debounced!.mult : undefined,
      }),
    enabled: !!debounced,
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[1] === code ? prev : undefined),
  })

  function pick(c: string) {
    if (!c) return
    setVals(null)
    setDebounced(null)
    setParams({ code: c })
  }

  const d = country.data?.defaults
  const s = scen.data
  const cut = ov.data?.cutoffs

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="What if?"
        subtitle="Choose a country, move the sliders, and see what could change. Results show what goes together in the data, not a guaranteed outcome."
        right={<CountrySearch onPick={pick} placeholder={country.data?.country ?? 'Search a country'} className="w-64" />}
      />

      {country.error && <ErrorBox error={country.error} onRetry={() => country.refetch()} />}

      {d && vals && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Card className="space-y-8 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{country.data?.country}</h2>
              <Link to={`/country/${code}`} className="text-sm font-semibold text-brand">
                Full profile
              </Link>
            </div>

            {s && s.assumed_inputs.length > 0 && (
              <div className="flex gap-2 rounded-xl bg-unk-soft p-3 text-sm text-ink/80">
                <AlertTriangle size={18} className="mt-0.5 shrink-0 text-unk" />
                <span>
                  No published number for {s.assumed_inputs.map((k) => PLAIN[k] ?? k).join(' and ')}. We used the typical value for the region, so treat this
                  as a rough guide.
                </span>
              </div>
            )}

            <Slider
              label="Teens finishing middle school"
              hint="Out of every 100 teenagers, how many finish."
              value={vals.comp}
              min={15}
              max={100}
              step={0.5}
              fmtv={(v) => `${v.toFixed(0)}%`}
              base={`${d.completion.value.toFixed(0)}%${d.completion.year ? ` (${d.completion.year})` : ''}`}
              onChange={(v) => setVals({ ...vals, comp: v })}
            />
            <Slider
              label="Children out of school"
              hint="Out of every 100 children, how many are not in school."
              value={vals.oos}
              min={0}
              max={60}
              step={0.5}
              fmtv={(v) => `${v.toFixed(0)}%`}
              base={`${d.out_of_school.value.toFixed(0)}%${d.out_of_school.year ? ` (${d.out_of_school.year})` : ''}`}
              onChange={(v) => setVals({ ...vals, oos: v })}
            />
            <Slider
              label="Income per person"
              hint="How much richer, or poorer, the country becomes."
              value={vals.mult}
              min={0.5}
              max={4}
              step={0.1}
              fmtv={(v) => `${v.toFixed(1)}x`}
              base={`about $${Math.round(d.gdp.value).toLocaleString('en-US')} a year`}
              onChange={(v) => setVals({ ...vals, mult: v })}
            />

            <div className="flex flex-wrap gap-2 border-t border-line pt-5">
              <span className="w-full text-sm font-semibold text-muted">Quick tries</span>
              {[
                { l: '20 more points of teens finish', f: () => setVals({ ...vals, comp: Math.min(100, d.completion.value + 20) }) },
                { l: 'Half as many children out of school', f: () => setVals({ ...vals, oos: d.out_of_school.value / 2 }) },
                { l: 'Double income', f: () => setVals({ ...vals, mult: 2 }) },
                { l: 'Reset', f: () => setVals({ oos: d.out_of_school.value, comp: d.completion.value, mult: 1 }) },
              ].map((p) => (
                <button key={p.l} onClick={p.f} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium hover:border-brand">
                  {p.l}
                </button>
              ))}
            </div>
          </Card>

          <div className="space-y-4">
            {s ? (
              <Card className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  {([
                    { t: 'Today', side: s.baseline, tone: false },
                    { t: 'With your changes', side: s.scenario, tone: true },
                  ] as const).map((b) => (
                    <div key={b.t} className={`rounded-2xl p-4 ${b.tone ? 'bg-brand-soft' : 'bg-soft'}`}>
                      <div className="text-sm font-semibold text-muted">{b.t}</div>
                      <div className="mt-1 text-5xl font-extrabold tracking-tight" style={{ color: RISK[b.side.risk as Risk].color }}>
                        {fmt(b.side.learning_years)}
                      </div>
                      <div className="text-xs text-muted">learning years</div>
                      <div className="mt-2">
                        <RiskBadge risk={b.side.risk} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 text-center">
                  <div className={`text-3xl font-extrabold tracking-tight first-letter:uppercase ${s.delta > 0.04 ? 'text-ok' : s.delta < -0.04 ? 'text-urgent' : 'text-muted'}`}>
                    {signedDuration(s.delta)}
                  </div>
                  <div className="text-sm text-muted">of schooling that really counts</div>
                </div>

                {cut && <ScaleBar today={s.baseline.learning_years} now={s.scenario.learning_years} urgent={cut.urgent_below} support={cut.support_below} />}

                {s.scenario.years_to_next_level !== null && (
                  <p className="mt-4 rounded-xl bg-soft p-3 text-sm text-ink/80">
                    This country would need about <strong>{durationText(s.scenario.years_to_next_level)}</strong> more of schooling that really counts to reach the
                    next level.
                  </p>
                )}
                {Math.abs(s.delta) < 0.04 && (Math.abs(s.scenario.inputs.completion - s.baseline.inputs.completion.value) > 1 || Math.abs(s.scenario.inputs.out_of_school - s.baseline.inputs.out_of_school.value) > 1) && (<p className="mt-3 rounded-xl bg-soft p-3 text-sm text-ink/80">The model sees no difference in this range. That does not mean the change would not help in real life. The model learns from past countries, and its answer only moves once a value passes a point it has seen change results. Try a bigger change.</p>)}
                {s.scenario.risk === 'urgent' && s.delta > 0.5 && (
                  <p className="mt-3 rounded-xl bg-warn-soft p-3 text-sm text-[#8a5a00]">Better, but still in the group that needs urgent help.</p>
                )}

                {Object.keys(s.clipped).length > 0 && (
                  <p className="mt-3 rounded-xl bg-warn-soft p-3 text-sm text-[#8a5a00]">
                    Some values were held to the range the model has seen:{' '}
                    {Object.entries(s.clipped)
                      .map(([k, v]) => `${PLAIN[k] ?? k} kept at ${v.used.toLocaleString('en-US')}`)
                      .join(', ')}
                    .
                  </p>
                )}

                {detailed && (
                  <p className="mt-3 text-xs text-muted">
                    Likely range with your changes: {fmt(s.scenario.low)} to {fmt(s.scenario.high)} learning years. Income basis: {s.scenario.inputs.gdp_basis}.
                  </p>
                )}
                <p className="mt-4 text-xs text-muted">{s.disclaimer}</p>
              </Card>
            ) : (
              <Card className="p-10 text-center text-sm text-muted">Working it out</Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
