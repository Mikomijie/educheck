import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Wifi } from 'lucide-react'
import { api } from '../lib/api'
import { Card, Chip, ErrorBox, Loading, PageHeader } from '../components/ui'
import { useView } from '../lib/view'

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
        subtitle="Where learning is weakest and school resources are scarce, reusable learning materials could go first. This supports the global goal of responsible use of resources (SDG 12)."
      />

      <Card className="mb-6 border-warn/30 bg-warn-soft p-5 text-[15px] leading-relaxed text-[#6b4500]">
        <strong>A targeting aid, not a waste meter.</strong> None of our datasets measure waste directly. This list shows where the need is greatest, so
        that books and materials that can be reused, or digital ones where schools are connected, are not spread too thin.
      </Card>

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
              <span className="text-lg font-extrabold text-urgent">{c.priority_score.toFixed(0)}</span>
            </div>
            <div className="mt-4 flex gap-2 rounded-xl bg-soft p-3 text-sm">
              {c.internet_pct !== null && c.internet_pct >= 50 ? <Wifi size={18} className="mt-0.5 shrink-0 text-brand" /> : <BookOpen size={18} className="mt-0.5 shrink-0 text-warn" />}
              <span>{c.materials_hint}.</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {c.actions.map((a) => (
                <Chip key={a}>{a}</Chip>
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
        School internet data exists for only {d.internet_coverage_countries} countries, and for {d.internet_known_among_listed} of the {d.countries.length}{' '}
        listed here. Where it is unknown we say so rather than guess.
      </p>
    </div>
  )
}
