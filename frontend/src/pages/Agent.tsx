import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Send, Sparkles } from 'lucide-react'
import { api, ApiError, type AgentStep } from '../lib/api'
import { Card, Markdown, PageHeader } from '../components/ui'
import { TOOL_LABELS } from '../lib/format'

interface Msg {
  role: 'user' | 'assistant'
  content: string
  trace?: AgentStep[]
  error?: boolean
}

const SUGGESTIONS = [
  'Which 5 countries need help most?',
  'What happens in Niger if 60% of teens finish middle school?',
  'Why can you not assess Nigeria?',
  'Where are girls most behind in secondary school?',
  'Compare Chad, Mali and Niger',
]

function Trace({ steps }: { steps: AgentStep[] }) {
  const [open, setOpen] = useState(false)
  if (!steps.length) return null
  return (
    <div className="mt-3 rounded-xl bg-soft p-3 text-sm">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between font-semibold text-muted">
        <span>How I got this ({steps.length} step{steps.length > 1 ? 's' : ''})</span>
        <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ol className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="rounded-lg bg-white p-2.5">
              <div className="font-semibold text-ink">
                {i + 1}. {TOOL_LABELS[s.tool] ?? s.tool}
              </div>
              <div className="text-xs text-muted">{Object.entries(s.args).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join(' | ') || 'no options'}</div>
              {s.summary && <div className="mt-1 text-xs text-ink/70">{s.summary}</div>}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default function Agent() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const health = useQuery({ queryKey: ['health'], queryFn: api.health })

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs, busy])

  async function send(q: string) {
    const question = q.trim()
    if (!question || busy) return
    const history = msgs.filter((m) => !m.error).slice(-8).map((m) => ({ role: m.role, content: m.content }))
    setMsgs((m) => [...m, { role: 'user', content: question }])
    setText('')
    setBusy(true)
    try {
      const r = await api.agent(question, history)
      setMsgs((m) => [...m, { role: 'assistant', content: r.answer, trace: r.trace }])
    } catch (e) {
      const content =
        e instanceof ApiError && e.status === 503
          ? 'The AI assistant is switched off on this server. Everything else in EduPulse still works.'
          : e instanceof ApiError && e.status === 0
            ? e.message
            : 'The AI service could not answer right now. Please try again in a moment.'
      setMsgs((m) => [...m, { role: 'assistant', content, error: true }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <PageHeader
        title="Ask the AI"
        subtitle="Ask in plain words. Every number comes from our data, and you can open each answer to see exactly how it was found."
        right={
          health.data && (
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${health.data.agent_enabled ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-[#8a5a00]'}`}>
              {health.data.agent_enabled ? 'AI is on' : 'AI is off on this server'}
            </span>
          )
        }
      />

      <Card className="flex min-h-[460px] flex-col p-5">
        <div className="flex-1 space-y-5">
          {msgs.length === 0 && (
            <div className="py-6 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <Sparkles size={24} />
              </span>
              <div className="mt-3 text-lg font-bold">What would you like to know?</div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-line bg-white px-4 py-2 text-sm hover:border-brand">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`fade-up flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[88%] rounded-2xl px-4 py-3 ${m.role === 'user' ? 'bg-ink text-white' : m.error ? 'bg-warn-soft text-[#6b4500]' : 'bg-soft'}`}>
                {m.role === 'user' ? <p className="text-[15px]">{m.content}</p> : <Markdown text={m.content} />}
                {m.trace && <Trace steps={m.trace} />}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex gap-1.5 px-2 py-3">
              <span className="dot h-2 w-2 rounded-full bg-brand" />
              <span className="dot h-2 w-2 rounded-full bg-brand [animation-delay:0.2s]" />
              <span className="dot h-2 w-2 rounded-full bg-brand [animation-delay:0.4s]" />
            </div>
          )}
          <div ref={end} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(text)
          }}
          className="mt-4 flex gap-2"
        >
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about any country" maxLength={1000} className="flex-1" />
          <button type="submit" disabled={busy || !text.trim()} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-5 text-sm font-semibold text-white disabled:opacity-50">
            <Send size={15} /> Ask
          </button>
        </form>
      </Card>
    </div>
  )
}
