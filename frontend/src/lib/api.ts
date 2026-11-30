// All calls to the Python API live here, with the shape of every answer.

const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, init)
  } catch {
    throw new ApiError(0, 'The server is waking up or busy. Wait a few seconds and try again.')
  }
  if (!res.ok) {
    let msg = res.statusText
    try {
      const j = await res.json()
      if (j?.detail) msg = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail)
    } catch {
      /* keep status text */
    }
    throw new ApiError(res.status, msg)
  }
  return res.json() as Promise<T>
}

type Params = Record<string, string | number | boolean | null | undefined>
function qs(p: Params): string {
  const u = new URLSearchParams()
  Object.entries(p).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') u.set(k, String(v))
  })
  const s = u.toString()
  return s ? `?${s}` : ''
}

/* ---------- Types ---------- */

export type Risk = 'urgent' | 'support' | 'on_track'

export interface Row {
  code: string
  country: string
  region: string
  year: number
  stale: boolean
  predicted_learning_years: number | null
  observed_learning_years: number | null
  risk: Risk
  risk_label: string
  out_of_school_rate: number | null
  completion_rate: number | null
  gdp_per_capita_ppp: number | null
  pupils_per_teacher: number | null
  pupils_per_teacher_year: number | null
  spend_pct_gdp: number | null
  internet_pct: number | null
  actions: string[]
  materials_hint: string
}

export interface PriorityRow extends Row {
  rank: number
  priority_score: number
  components: { learning: number | null; exclusion: number | null; retention: number | null; resources: number | null }
  resources_missing: boolean
}

export interface ModelCard {
  target: string
  model: string
  inputs: string[]
  training_rows: number
  training_countries: number
  cross_validated_r2: number
  cross_validated_mae_years: number
  held_out_r2: number
  held_out_mae_years: number
  held_out_countries: number
  plain_accuracy: string
  importance: { gdp: number; completion: number; out_of_school: number }
  disclaimer: string
}

export interface Insight {
  kind: 'pattern' | 'scenario' | 'gap' | 'caution'
  title: string
  body: string
}

export interface Overview {
  countries_scored: number
  countries_in_data: number
  by_risk: { urgent: number; support: number; on_track: number }
  by_region: Record<string, { countries: number; urgent: number; support: number; on_track: number }>
  stale_countries: number
  unscorable_with_data: number
  model: ModelCard
  insights: Insight[]
  top_priority: PriorityRow[]
  cutoffs: { urgent_below: number; support_below: number }
}

export interface MapData {
  year: number | null
  countries: Row[]
  unscorable: { code: string; country: string }[]
  count: number
}

export interface SeriesPoint {
  year: number
  out_of_school: number | null
  completion: number | null
  gdp: number | null
  predicted: number | null
  observed: number | null
  spend_pct_gdp: number | null
  pupils_per_teacher: number | null
  internet_pct: number | null
}

export interface ScenarioDefault {
  value: number
  year: number | null
  source: string
}

export interface Country {
  code: string
  country: string
  region: string
  series: SeriesPoint[]
  defaults: { out_of_school: ScenarioDefault; completion: ScenarioDefault; gdp: ScenarioDefault }
  status: 'scored' | 'not_scorable'
  latest?: Row
  missing_inputs: string[]
  reason?: string
  known_figures?: {
    observed_learning_years: { value: number; year: number } | null
    pupils_per_teacher: { value: number; year: number } | null
    spend_pct_gdp: { value: number; year: number } | null
  }
}

export interface CountryListItem {
  code: string
  country: string
  region: string
  status: 'scored' | 'not_scorable'
}

export interface ScenarioSide {
  learning_years: number
  low: number
  high: number
  risk: Risk
  risk_label: string
  years_to_next_level: number | null
}

export interface Scenario {
  code: string
  country: string
  scorable_by_data: boolean
  baseline: ScenarioSide & { inputs: Country['defaults'] }
  scenario: ScenarioSide & {
    inputs: { out_of_school: number; completion: number; gdp: number; gdp_basis: string }
  }
  delta: number
  clipped: Record<string, { asked: number; used: number }>
  assumed_inputs: string[]
  data_year: number | null
  summary: string
  disclaimer: string
}

export interface InsightPoint {
  code: string
  country: string
  year: number
  x: number
  y: number
}

export interface InsightFinding {
  key: 'exclusion' | 'retention' | 'spending' | 'income'
  label: string
  unit: string
  log_x: boolean
  r: number
  n: number
  countries: number
  line: { x0: number; y0: number; x1: number; y1: number }
  points: InsightPoint[]
}

export interface InsightGap {
  code: string
  country: string
  observed: number
  expected: number
  gap: number
}

export interface Insights {
  findings: InsightFinding[]
  income: { year: number; n: number; better: InsightGap[]; worse: InsightGap[] }
  spending: { year: number; n: number; rows: { code: string; country: string; spend: number; learning: number }[] }
}
export interface PerfRow {
  code: string
  country: string
  region: string
  year: number
  observed: number
  expected: number
  gap: number
  gdp_per_capita_ppp: number | null
}

export interface Performance {
  basis: string
  doing_better: PerfRow[]
  doing_worse: PerfRow[]
  countries_compared: number
}

export interface GpiRow {
  code: string
  country: string
  region: string
  gpi: number
  female: number
  male: number
  year: number
}

export interface Equity {
  available: boolean
  level?: string
  region?: string | null
  countries?: number
  girls_behind?: number
  at_parity?: number
  boys_behind?: number
  lowest_girls_gpi?: GpiRow[]
  lowest_boys_gpi?: GpiRow[]
  note?: string
}

export interface Sdg12 {
  countries: {
    code: string
    country: string
    region: string
    year: number
    internet_pct: number | null
    pupils_per_teacher: number | null
    actions: string[]
    materials_hint: string
    pressures: string[]
    pressures_checked: number
    sustainability_rule: string
    priority_score: number
  }[]
  internet_known_among_listed: number
  cutoffs: Record<string, number>
  internet_coverage_countries: number
  note: string
}

export interface Method {
  model: ModelCard
  risk_cutoffs: { urgent_below: number; support_below: number }
  scenario_limits: Record<string, { min: number; max: number }>
  last_observed_year: number
  data_gaps: string[]
  sources: string[]
}

export interface Health {
  status: string
  countries_scored: number
  agent_enabled: boolean
}

export interface AgentStep {
  tool: string
  args: Record<string, unknown>
  summary: string
}

export interface AgentReply {
  answer: string
  trace: AgentStep[]
  model: string
}

export interface Brief {
  country: string
  brief: string
  model: string
}

export interface Weights {
  learning: number
  exclusion: number
  retention: number
  resources: number
}

/* ---------- Calls ---------- */

export const api = {
  health: () => request<Health>('/api/health'),
  overview: () => request<Overview>('/api/overview'),
  regions: () => request<{ regions: string[] }>('/api/regions'),
  countries: () => request<CountryListItem[]>('/api/countries'),
  years: () => request<{ years: number[] }>('/api/years'),
  map: (year?: number | null) => request<MapData>(`/api/map${qs({ year })}`),
  country: (code: string) => request<Country>(`/api/country/${encodeURIComponent(code)}`),
  priority: (w: Weights, region?: string, includeStale = true) =>
    request<{ weights: Weights; countries: PriorityRow[]; note: string }>(
      `/api/priority${qs({ ...w, region, include_stale: includeStale, limit: 300 })}`,
    ),
  scenario: (p: {
    code: string
    out_of_school?: number
    completion?: number
    gdp_multiplier?: number
    year?: number
  }) => request<Scenario>(`/api/scenario${qs(p)}`),
  insights: () => request<Insights>('/api/insights'),
  performance: (n = 5) => request<Performance>(`/api/performance${qs({ n })}`),
  equity: (level: string, region?: string) => request<Equity>(`/api/equity${qs({ level, region })}`),
  sdg12: (n = 12) => request<Sdg12>(`/api/sdg12${qs({ n })}`),
  method: () => request<Method>('/api/method'),
  brief: (code: string) => request<Brief>(`/api/brief/${encodeURIComponent(code)}`),
  agent: (message: string, history: { role: 'user' | 'assistant'; content: string }[]) =>
    request<AgentReply>('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    }),
}
