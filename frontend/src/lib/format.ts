import type { Risk } from './api'

export const RISK: Record<Risk, { label: string; color: string; soft: string; text: string }> = {
  urgent: { label: 'Needs urgent help', color: '#E5483A', soft: '#FDECEA', text: '#B42318' },
  support: { label: 'Needs support', color: '#E8A317', soft: '#FEF4DC', text: '#8A5A00' },
  on_track: { label: 'On track', color: '#12A150', soft: '#E3F6EC', text: '#0B6B37' },
}

export const UNSCORED = '#7C5CFF'
export const NODATA_DARK = '#2B4163'

export function fmt(v: number | null | undefined, d = 1, suffix = ''): string {
  return v === null || v === undefined || Number.isNaN(v) ? 'No data' : `${v.toFixed(d)}${suffix}`
}

export function money(v: number | null | undefined): string {
  return v === null || v === undefined ? 'No data' : `$${Math.round(v).toLocaleString('en-US')}`
}

/** Learning years as plain words: "9 months" or "2.4 years". */
export function durationText(years: number): string {
  const a = Math.abs(years)
  if (a < 1) return `${Math.max(1, Math.round(a * 12))} months`
  return `${a.toFixed(1)} years`
}

export function signedDuration(years: number): string {
  if (Math.abs(years) < 0.04) return 'no change'
  return `${years > 0 ? '+' : '-'}${durationText(years)}`
}

export function yearTag(year: number | null | undefined, stale = false): string {
  if (!year) return ''
  return stale ? `${year}, old data` : `${year}`
}

/** Colour from red (little learning) through amber to green (a lot). */
export function learningColor(years: number): string {
  const stops = ['#E5483A', '#F5B83D', '#12A150']
  const t = Math.min(1, Math.max(0, (years - 3) / 10)) * 2
  const i = Math.min(1, Math.floor(t))
  const f = t - i
  const a = stops[i]
  const b = stops[i + 1]
  const ch = (h: string, o: number) => parseInt(h.slice(o, o + 2), 16)
  const mix = (o: number) => Math.round(ch(a, o) + (ch(b, o) - ch(a, o)) * f)
  return `rgb(${mix(1)},${mix(3)},${mix(5)})`
}

export const TOOL_LABELS: Record<string, string> = {
  get_country: 'Looked up a country',
  rank_countries: 'Ranked countries by urgency',
  run_scenario: 'Ran a what-if',
  compare_countries: 'Compared countries side by side',
  list_unscorable: 'Checked which countries lack data',
  gender_gap: 'Checked girls and boys enrolment',
}

export const LEVEL_LABELS: Record<string, string> = {
  primary: 'Primary school',
  secondary: 'Middle and high school',
  tertiary: 'University and college',
}
