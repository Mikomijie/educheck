import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { Bar, Card, ErrorBox, Loading, PageHeader } from '../components/ui'
import { useView } from '../lib/view'

export default function Method() {
  const { detailed } = useView()
  const q = useQuery({ queryKey: ['method'], queryFn: api.method })
  if (q.isLoading) return <Loading label="Loading" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />
  const m = q.data
  const imp = m.model.importance

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <PageHeader title="How it works, and what it cannot do" subtitle="Everything behind the numbers, in plain words. If something is a rough guide, we say so." />

      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold">What we measure</h2>
          <p className="mt-2 leading-relaxed text-ink/85">
            <strong>Learning years</strong> are the years of schooling that really count. A child can sit in school for 12 years and still learn what is
            expected in fewer. This number accounts for both how long children stay and how much they learn.
          </p>
          <p className="mt-3 text-ink/85">
            Under <strong>{m.risk_cutoffs.urgent_below.toFixed(1)}</strong> learning years a country needs urgent help. Under{' '}
            <strong>{m.risk_cutoffs.support_below.toFixed(1)}</strong> it needs support.
          </p>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold">What the model looks at</h2>
          <p className="mt-2 text-ink/85">It looks at three things for each country and learns how they go together with learning years.</p>
          <div className="mt-4 space-y-4">
            {[
              { l: 'Income per person', v: imp.gdp },
              { l: 'Teens finishing middle school', v: imp.completion },
              { l: 'Children out of school', v: imp.out_of_school },
            ].map((r) => (
              <div key={r.l}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-semibold">{r.l}</span>
                  <span className="text-muted">{Math.round(r.v * 100)}% of the pattern</span>
                </div>
                <Bar value={r.v * 100} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold">How accurate is it?</h2>
          <p className="mt-2 text-ink/85">
            {m.model.plain_accuracy}. That is the cross-checked figure ({m.model.cross_validated_mae_years} years). On {m.model.held_out_countries} countries kept hidden from the start it was a little better ({m.model.held_out_mae_years} years), which is the best case, not the typical one.
          </p>
          {detailed && (
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-soft p-3">
                <dt className="text-muted">Hidden-country test</dt>
                <dd className="font-bold">R2 {m.model.held_out_r2}, error {m.model.held_out_mae_years} years</dd>
              </div>
              <div className="rounded-xl bg-soft p-3">
                <dt className="text-muted">Cross-checked across countries</dt>
                <dd className="font-bold">R2 {m.model.cross_validated_r2}, error {m.model.cross_validated_mae_years} years</dd>
              </div>
              <div className="rounded-xl bg-soft p-3 sm:col-span-2">
                <dt className="text-muted">Model</dt>
                <dd className="font-bold">
                  {m.model.model}, trained on {m.model.training_rows} country-years from {m.model.training_countries} countries
                </dd>
              </div>
            </dl>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold">How the "need score" works</h2>
          <p className="mt-2 text-ink/85">
            Each country gets a score from 0 to 100 that combines four things: low learning, children out of school, teens leaving early, and scarce school
            resources. On the Priorities page you choose how much each one counts. If a country has no resources data, that part is left out rather than
            guessed.
          </p>
        </Card>

        <Card className="border-warn/30 bg-warn-soft p-6">
          <h2 className="text-xl font-bold text-[#6b4500]">What it cannot do</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-[#6b4500]">
            {m.data_gaps.map((g) => (
              <li key={g} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
                {g}
              </li>
            ))}
            <li className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
              {m.model.disclaimer}
            </li>
          </ul>
        </Card>

        {detailed && (
          <Card className="p-6">
            <h2 className="text-xl font-bold">Limits of the what-if simulator</h2>
            <p className="mt-2 text-sm text-muted">Values are held to the range the model learned from.</p>
            <ul className="mt-3 space-y-1 text-sm">
              {Object.entries(m.scenario_limits).map(([k, v]) => (
                <li key={k}>
                  {k.replaceAll('_', ' ')}: {v.min.toLocaleString('en-US', { maximumFractionDigits: 1 })} to {v.max.toLocaleString('en-US', { maximumFractionDigits: 1 })}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="p-6">
          <h2 className="text-xl font-bold">Where the data comes from</h2>
          <ul className="mt-3 space-y-1 text-ink/85">
            {m.sources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
