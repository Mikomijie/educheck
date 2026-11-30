import { Reveal } from './ui'

const PATH = [
  { k: 'Access', q: 'Who gets in?', d: 'How many people have any formal education, and where the gaps remain.' },
  { k: 'Retention', q: 'Who stays?', d: 'Who finishes lower secondary school, not just who starts.' },
  { k: 'Learning', q: 'What is gained?', d: 'Years of schooling that really count, once learning is taken into account.' },
  { k: 'Resources', q: 'What makes it possible?', d: 'Spending, qualified teachers, internet access and the strength of the economy.' },
]

const DATA = [
  { k: 'Access', d: 'Share of people with formal education, and how it grew over time.' },
  { k: 'Participation', d: 'Boys and girls in primary, secondary and higher education.' },
  { k: 'Learning', d: 'Years of schooling adjusted for how much children really learn.' },
  { k: 'Exclusion', d: 'How many children, teens and young people are outside school.' },
]

const NOT = [
  'We did not force all four datasets into one table. No country and year appears in all four.',
  'We did not treat regional totals as if they were single countries.',
  'We did not call a link between two things a cause.',
  'We did not say a screening score proves waste or failure.',
  'We did not treat a what if year as a promise about the future.',
  'We did not pick the model by how it did on the data it learned from.',
]

export function PathSection() {
  return (
    <section className="px-5 py-16">
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="text-sm font-semibold uppercase tracking-wide text-brand">The path we followed</div>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Beyond access, into outcomes</h2>
          <p className="mt-2 max-w-2xl text-muted">Going to school is only the start. We followed the evidence from who gets in, to who stays, to what is learned, to what makes it possible.</p>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PATH.map((s, i) => (
            <Reveal key={s.k} delay={i * 70}>
              <div className="h-full rounded-2xl border border-line bg-white p-6">
                <div className="text-sm font-bold text-brand">{i + 1}. {s.k}</div>
                <h3 className="mt-2 text-lg font-bold text-ink">{s.q}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h3 className="mt-14 text-2xl font-extrabold tracking-tight">The four datasets we started with</h3>
          <p className="mt-2 max-w-3xl text-muted">134 countries appear in all four, but no country and year appears in all four. So we joined data only where the evidence really matched, one question at a time.</p>
        </Reveal>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DATA.map((s, i) => (
            <Reveal key={s.k} delay={i * 70}>
              <div className="h-full rounded-2xl border border-line bg-bg p-6">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">Dataset {i + 1}</div>
                <h4 className="mt-1 text-lg font-bold text-ink">{s.k}</h4>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h3 className="mt-14 text-2xl font-extrabold tracking-tight">What we deliberately did not do</h3>
        </Reveal>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {NOT.map((t, i) => (
            <Reveal key={t} delay={i * 50}>
              <li className="flex gap-3 rounded-xl border border-line bg-white p-4 text-[15px] text-ink">
                <span className="font-bold text-brand">{i + 1}</span>
                <span>{t}</span>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
