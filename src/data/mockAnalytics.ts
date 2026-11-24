/**
 * Mock analytical data.
 *
 * The DummyJSON users API has no revenue, orders or traffic information, so
 * those metrics are generated here. Everything is seeded by calendar date, so
 * a given day always produces the same numbers (refreshing never reshuffles
 * charts) while the series still trends upward like a growing product.
 */
import type { DailyMetric, ShareItem } from '../types/analytics'
import { addDays, today } from '../utils/date'
import { hashString, mulberry32 } from '../utils/random'

/** Two years of history so every range can be compared to its previous period. */
export const HISTORY_DAYS = 730

/** Sunday → Saturday seasonality multipliers. */
const WEEKDAY_FACTOR = [0.82, 1.02, 1.05, 1.06, 1.04, 1.08, 0.93] as const

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

function buildDay(date: Date, progress: number): DailyMetric {
  const rand = mulberry32(hashString(`metrics:${dateKey(date)}`))
  const weekday = WEEKDAY_FACTOR[date.getDay()] ?? 1
  const trend = 0.55 + 0.45 * progress

  const revenue = Math.round(16_400 * trend * weekday * (0.82 + 0.36 * rand()))
  const orders = Math.max(1, Math.round(revenue / (520 + 80 * rand())))

  const sessions = Math.round(1_850 * trend * weekday * (0.85 + 0.3 * rand()))
  const visitors = Math.round(sessions * (0.64 + 0.08 * rand()))
  const pageViews = Math.round(sessions * (2.7 + 0.5 * rand()))
  const bounceRate = 0.45 - 0.07 * progress + 0.05 * (rand() - 0.5)
  const avgSeconds = 175 + 55 * progress + 30 * (rand() - 0.5)
  const conversionRate = 0.024 + 0.009 * progress + 0.006 * (rand() - 0.5)

  return {
    date,
    revenue,
    orders,
    sessions,
    visitors,
    pageViews,
    bouncedSessions: Math.round(sessions * bounceRate),
    sessionSeconds: Math.round(sessions * avgSeconds),
    conversions: Math.round(sessions * conversionRate),
  }
}

let cache: { key: string; metrics: DailyMetric[] } | null = null

/** Daily metrics for the last {@link HISTORY_DAYS} days, oldest first (memoised per day). */
export function getDailyMetrics(): DailyMetric[] {
  const anchor = today()
  const key = dateKey(anchor)
  if (cache?.key === key) return cache.metrics

  const metrics = Array.from({ length: HISTORY_DAYS }, (_, i) => {
    const date = addDays(anchor, -(HISTORY_DAYS - 1 - i))
    return buildDay(date, i / (HISTORY_DAYS - 1))
  })
  cache = { key, metrics }
  return metrics
}

/** Sums a numeric field over metrics whose date falls in [start, end). */
export function sumMetric(
  metrics: readonly DailyMetric[],
  field: Exclude<keyof DailyMetric, 'date'>,
  start: Date,
  end: Date,
): number {
  const from = start.getTime()
  const to = end.getTime()
  let total = 0
  for (const day of metrics) {
    const t = day.date.getTime()
    if (t >= from && t < to) total += day[field]
  }
  return total
}

/* ------------------------------------------------------------------ */
/*  Static breakdowns (shares jittered per range for realism)          */
/* ------------------------------------------------------------------ */

const TRAFFIC_SOURCE_BASE: ReadonlyArray<[string, number]> = [
  ['Organic search', 38],
  ['Direct', 24],
  ['Referral', 16],
  ['Social media', 13],
  ['Email campaigns', 9],
]

const DEVICE_BASE: ReadonlyArray<[string, number]> = [
  ['Desktop', 54],
  ['Mobile', 38],
  ['Tablet', 8],
]

function jitterShares(base: ReadonlyArray<[string, number]>, total: number, seed: string): ShareItem[] {
  const rand = mulberry32(hashString(seed))
  const weights = base.map(([name, weight]) => [name, weight * (0.9 + 0.2 * rand())] as const)
  const sum = weights.reduce((acc, [, w]) => acc + w, 0)
  return weights.map(([name, w]) => ({
    name,
    share: (w / sum) * 100,
    value: Math.round((w / sum) * total),
  }))
}

export function getTrafficSources(totalSessions: number, rangeKey: string): ShareItem[] {
  return jitterShares(TRAFFIC_SOURCE_BASE, totalSessions, `sources:${rangeKey}`)
}

export function getDeviceSplit(totalSessions: number, rangeKey: string): ShareItem[] {
  return jitterShares(DEVICE_BASE, totalSessions, `devices:${rangeKey}`)
}

/** How each device's engagement differs from the overall average (mock). */
export const DEVICE_PROFILE: Readonly<Record<string, { sessionFactor: number; bounceFactor: number }>> = {
  Desktop: { sessionFactor: 1.18, bounceFactor: 0.86 },
  Mobile: { sessionFactor: 0.82, bounceFactor: 1.18 },
  Tablet: { sessionFactor: 0.97, bounceFactor: 1.02 },
}

/** Ratios between funnel stages, applied to real (mock) visitor totals. */
export const FUNNEL_RATIOS = {
  signupPerVisitor: 0.11,
  activatedPerSignup: 0.6,
} as const
