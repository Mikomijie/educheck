import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Leaf, Wifi } from 'lucide-react'
import { api } from '../lib/api'
import { Card, Chip, ErrorBox, Loading, PageHeader, Reveal } from '../components/ui'
import { useView } from '../lib/view'

const PRESSURES = ['Many children out of school', 'Few teens finish middle school', 'Crowded classrooms', 'Little school internet']

export default function Target() {
  const { detailed } = useView()
  const q = useQuery({ queryKey: ['sdg12', 12], queryFn: () => api.sdg12(12) })
  if (q.isLoading) return <Loading label="Finding where to target" />
  if (q.error || !q.data) return <ErrorBox error={q.error} onRetry={() => q.refetch()} />
  const d = q.data

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <PageHeader
        title="Where to target"
        subtitle="Where several school pressures pile up in the same country, shared and reusable learning materials could go first, and lessons on sustainable living could start early. This supports the global goal of responsible use of resources (SDG 12)."
      />

      <Card className="mb-6 border-warn/30 bg-warn-soft p-5 text-[15px] leading-relaxed text-[#6b4500]">
        <strong>A targeting aid, not a waste meter.</strong> None of our datasets measure waste directly. This list shows where the need is greatest, so
        that books and materials that can be reused, or digital ones where schools are connected, are not spread too thin.
      </Card>

      <Reveal>
        <Card className="mb-6 p-5">
          <div className="font-bold">How we pick these countries</div>
          <p className="mt-1 text-sm text-muted">
            We only look at countries that already need urgent help. For each one we check four pressures. A pressure counts when the country is in the
            worst third on that measure.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESSURES.map((p) => (
              <Chip key={p} tone="warn">
                {p}
              </Chip>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            Countries where all the checked pressures overlap come first. A missing measure is never counted as a pressure, and countries with fewer than three
            known measures are left out.
          </p>
          {detailed && (
            <p className="mt-2 text-xs text-muted">
              Worst-third cut-offs: out of school {d.cutoffs.out_of_school_rate}% or more, middle-school completion {d.cutoffs.completion_rate}% or less,{' '}
              {d.cutoffs.pupils_per_teacher} or more pupils per qualified teacher, school internet {d.cutoffs.internet_pct}% or less.
            </p>
          )}
        </Card>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2">
        {d.countries.map((c, i) => (
          <Card key={c.code} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <Link to={`/country/${c.code}`} className="text-lg font-bold hover:text-brand">
                    {c.country}
                  </Link>
                  <div className="text-xs text-muted">
                    {c.region}, {c.year}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-urgent">
                  {c.pressures.length} of {c.pressures_checked}
                </div>
                <div className="text-xs text-muted">pressures overlap</div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {c.pressures.map((p) => (
                <Chip key={p} tone="warn">
                  {p}
                </Chip>
              ))}
            </div>

            <div className="mt-4 flex gap-2 rounded-xl bg-soft p-3 text-sm">
              {c.internet_pct !== null && c.internet_pct >= 50 ? <Wifi size={18} className="mt-0.5 shrink-0 text-brand" /> : <BookOpen size={18} className="mt-0.5 shrink-0 text-warn" />}
              <span>{c.materials_hint}.</span>
            </div>
            <div className="mt-2 flex gap-2 rounded-xl bg-brand-soft p-3 text-sm text-brand-dark">
              <Leaf size={18} className="mt-0.5 shrink-0" />
              <span>
                <strong>Rule of thumb:</strong> {c.sustainability_rule}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {c.actions.map((a) => (
                <Chip key={a} tone="muted">
                  {a}
                </Chip>
              ))}
            </div>
            {detailed && (
              <p className="mt-3 text-xs text-muted">
                Schools with internet: {c.internet_pct === null ? 'unknown' : `${c.internet_pct}%`}. Pupils per qualified teacher:{' '}
                {c.pupils_per_teacher === null ? 'unknown' : c.pupils_per_teacher}.
              </p>
            )}
          </Card>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted">
        The materials advice and the rule of thumb come from simple rules applied to the numbers above, not from the model. School internet data exists for
        only {d.internet_coverage_countries} countries, and for {d.internet_known_among_listed} of the {d.countries.length} listed here. Where it is unknown we
        say so rather than guess.
      </p>
    </div>
  )
}
