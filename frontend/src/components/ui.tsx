import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api, ApiError, type Risk } from '../lib/api'
import { RISK } from '../lib/format'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-panel shadow-[0_1px_2px_rgba(11,27,51,0.04)] ${className}`}>{children}</div>
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-base leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Kpi({
  label,
  value,
  hint,
  tone = 'ink',
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'ink' | 'urgent' | 'brand' | 'warn' | 'unk'
}) {
  const color = { ink: 'text-ink', urgent: 'text-urgent', brand: 'text-brand', warn: 'text-warn', unk: 'text-unk' }[tone]
  return (
    <Card className="p-5">
      <div className="text-sm font-medium text-muted">{label}</div>
      <div className={`mt-1 text-4xl font-extrabold tracking-tight ${color}`}>{value}</div>
      {hint && <div className="mt-1 text-sm text-muted">{hint}</div>}
    </Card>
  )
}

export function RiskBadge({ risk, className = '' }: { risk: Risk; className?: string }) {
  const r = RISK[risk]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
      style={{ background: r.soft, color: r.text }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
      {r.label}
    </span>
  )
}

export function Chip({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'warn' | 'unk' | 'muted' }) {
  const cls = {
    brand: 'bg-brand-soft text-brand-dark',
    warn: 'bg-warn-soft text-[#8a5a00]',
    unk: 'bg-unk-soft text-unk',
    muted: 'bg-soft text-muted',
  }[tone]
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{children}</span>
}

export function OldDataTag() {
  return <span className="rounded bg-warn-soft px-1.5 py-0.5 text-[11px] font-semibold text-[#8a5a00]">old data</span>
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 6000)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="py-24 text-center text-muted">
      <div className="flex items-center justify-center gap-2">
        <span className="dot h-2 w-2 rounded-full bg-brand" />
        <span className="dot h-2 w-2 rounded-full bg-brand [animation-delay:0.2s]" />
        <span className="dot h-2 w-2 rounded-full bg-brand [animation-delay:0.4s]" />
        <span className="ml-2 text-sm">{label}</span>
      </div>
      {slow && <p className="mx-auto mt-4 max-w-sm text-sm">Waking up the server. The first visit can take up to a minute, then everything is fast.</p>}
    </div>
  )
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const msg = error instanceof ApiError ? error.message : 'Something went wrong.'
  return (
    <Card className="mx-auto my-12 max-w-xl border-urgent/30 bg-urgent-soft p-6 text-center">
      <div className="text-lg font-bold text-urgent">We could not load this</div>
      <p className="mt-2 text-sm text-ink/80">{msg}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {onRetry && (
          <button onClick={onRetry} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white">
            Try again
          </button>
        )}
        <Link to="/" className="rounded-full border border-line bg-white px-5 py-2 text-sm font-semibold hover:border-brand">
          Back to home
        </Link>
      </div>
    </Card>
  )
}

export function Bar({ value, color = '#0f9d6b', height = 8 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-soft" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  )
}

export function CountryPicker({
  value,
  onChange,
  placeholder = 'Choose a country',
  className = '',
}: {
  value: string
  onChange: (code: string) => void
  placeholder?: string
  className?: string
}) {
  const q = useQuery({ queryKey: ['countries'], queryFn: api.countries, staleTime: Infinity })
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="">{placeholder}</option>
      {q.data?.map((c) => (
        <option key={c.code} value={c.code}>
          {c.country}
          {c.status === 'not_scorable' ? ' (not enough data to assess)' : ''}
        </option>
      ))}
    </select>
  )
}

export function CountUp({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setN(value)
      return
    }
    const start = performance.now()
    const dur = 1100
    let raf = 0
    const step = (t: number) => {
      const p = Math.min((t - start) / dur, 1)
      setN(value * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return (
    <>
      {n.toFixed(decimals)}
      {suffix}
    </>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${seen ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/** Tiny markdown: headings, bullets, **bold**. Enough for AI answers and briefs. */
export function Markdown({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <strong key={i} className="font-semibold text-ink">
          {p.slice(2, -2)}
        </strong>
      ) : (
        <span key={i}>{p}</span>
      ),
    )
  const lines = text.split('\n')
  return (
    <div className="space-y-2 text-[15px] leading-relaxed text-ink/90">
      {lines.map((raw, i) => {
        const l = raw.trimEnd()
        if (!l.trim()) return <div key={i} className="h-1" />
        const h = l.match(/^#{1,4}\s+(.*)$/)
        if (h)
          return (
            <h3 key={i} className="pt-2 text-base font-bold text-ink">
              {inline(h[1])}
            </h3>
          )
        const b = l.match(/^\s*[-*]\s+(.*)$/)
        if (b)
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
              <span>{inline(b[1])}</span>
            </div>
          )
        return <p key={i}>{inline(l)}</p>
      })}
    </div>
  )
}

export function CountrySearch({
  onPick,
  placeholder = 'Type a country, like Nig',
  className = '',
}: {
  onPick: (code: string) => void
  placeholder?: string
  className?: string
}) {
  const q = useQuery({ queryKey: ['countries'], queryFn: api.countries, staleTime: Infinity })
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const t = text.trim().toLowerCase()
  const list = (q.data ?? [])
    .filter((c) => t && c.country.toLowerCase().includes(t))
    .sort((a, b) => Number(b.country.toLowerCase().startsWith(t)) - Number(a.country.toLowerCase().startsWith(t)) || a.country.localeCompare(b.country))
    .slice(0, 8)
  function pick(code: string) {
    setOpen(false)
    setText('')
    onPick(code)
  }
  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        value={text}
        placeholder={placeholder}
        aria-label="Search for a country"
        autoComplete="off"
        onChange={(e) => {
          setText(e.target.value)
          setOpen(true)
          setHi(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setHi((h) => Math.min(h + 1, list.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setHi((h) => Math.max(h - 1, 0))
          } else if (e.key === 'Enter' && list[hi]) {
            e.preventDefault()
            pick(list[hi].code)
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
        className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-brand"
      />
      {open && t && (
        <ul className="absolute left-0 right-0 z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-line bg-white py-1 shadow-lg">
          {list.length === 0 && <li className="px-4 py-2 text-sm text-muted">No country matches</li>}
          {list.map((c, i) => (
            <li key={c.code}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  pick(c.code)
                }}
                onMouseEnter={() => setHi(i)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm ${i === hi ? 'bg-brand-soft' : ''}`}
              >
                <span className="font-medium text-ink">{c.country}</span>
                {c.status === 'not_scorable' && <span className="text-xs text-muted">not enough data to assess</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
