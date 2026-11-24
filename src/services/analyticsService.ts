/**
 * Pure analytics computations. Nothing here touches React – every function
 * takes data in and returns plain view-ready structures, which keeps the hooks
 * thin and makes the maths easy to unit-test.
 */
import { BLUE_RAMP, GENDER_COLORS, ROLE_COLORS, SERIES, STATUS_COLORS } from '../constants/chartTheme'
import { DEVICE_PROFILE, FUNNEL_RATIOS, getDeviceSplit, sumMetric } from '../data/mockAnalytics'
import type {
  DailyMetric,
  DateRangeKey,
  DistributionDimension,
  DistributionSlice,
  RevenueGranularity,
  RevenuePoint,
  SeriesPoint,
  ShareItem,
  TimeBucket,
  TrafficPoint,
  UserGrowthPoint,
} from '../types/analytics'
import { USER_STATUSES, type ApiUserRole, type User } from '../types/user'
import {
  bucketsForRange,
  endOfToday,
  getRangeBounds,
  monthlyBuckets,
  sparklineBuckets,
  weeklyBuckets,
} from '../utils/date'
import { capitalize, percentChange } from '../utils/format'

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function joinTimes(users: readonly User[], predicate: (user: User) => boolean = () => true): number[] {
  return users
    .filter(predicate)
    .map((user) => new Date(user.joinedAt).getTime())
    .sort((a, b) => a - b)
}

/** Number of sorted timestamps strictly before `limit` (binary search). */
function countBefore(sortedTimes: readonly number[], limit: number): number {
  let lo = 0
  let hi = sortedTimes.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if ((sortedTimes[mid] ?? 0) < limit) lo = mid + 1
    else hi = mid
  }
  return lo
}

function countBetween(sortedTimes: readonly number[], start: Date, end: Date): number {
  return countBefore(sortedTimes, end.getTime()) - countBefore(sortedTimes, start.getTime())
}

function sumByBuckets(
  metrics: readonly DailyMetric[],
  buckets: readonly TimeBucket[],
  field: Exclude<keyof DailyMetric, 'date'>,
): number[] {
  return buckets.map((bucket) => sumMetric(metrics, field, bucket.start, bucket.end))
}

/* ------------------------------------------------------------------ */
/*  KPI values                                                         */
/* ------------------------------------------------------------------ */

export interface KpiValue {
  current: number
  previous: number
  change: number | null
  sparkline: number[]
}

export interface DashboardKpiValues {
  totalUsers: KpiValue
  activeUsers: KpiValue
  revenue: KpiValue
  signupGrowth: KpiValue & { newUsers: number; previousNewUsers: number }
}

export function computeDashboardKpis(
  users: readonly User[],
  metrics: readonly DailyMetric[],
  range: DateRangeKey,
  days: number,
): DashboardKpiValues {
  const current = getRangeBounds(days)
  const previous = getRangeBounds(days, 1)
  const buckets = sparklineBuckets(range)

  const allTimes = joinTimes(users)
  const activeTimes = joinTimes(users, (user) => user.status === 'Active')

  // Users / active users: now vs. the start of the period.
  const totalNow = users.length
  const totalAtStart = countBefore(allTimes, current.start.getTime())
  const activeNow = activeTimes.length
  const activeAtStart = countBefore(activeTimes, current.start.getTime())

  // Revenue: this period vs. the previous one.
  const revenueNow = sumMetric(metrics, 'revenue', current.start, current.end)
  const revenuePrev = sumMetric(metrics, 'revenue', previous.start, previous.end)

  // Sign-up growth: new users this period vs. new users last period.
  const newNow = countBetween(allTimes, current.start, current.end)
  const newPrev = countBetween(allTimes, previous.start, previous.end)
  const signupChange = percentChange(newNow, newPrev)

  return {
    totalUsers: {
      current: totalNow,
      previous: totalAtStart,
      change: percentChange(totalNow, totalAtStart),
      sparkline: buckets.map((b) => countBefore(allTimes, b.end.getTime())),
    },
    activeUsers: {
      current: activeNow,
      previous: activeAtStart,
      change: percentChange(activeNow, activeAtStart),
      sparkline: buckets.map((b) => countBefore(activeTimes, b.end.getTime())),
    },
    revenue: {
      current: revenueNow,
      previous: revenuePrev,
      change: percentChange(revenueNow, revenuePrev),
      sparkline: sumByBuckets(metrics, buckets, 'revenue'),
    },
    signupGrowth: {
      current: signupChange ?? 0,
      previous: newPrev,
      change: signupChange,
      // Cumulative sign-ups within the period – reads as growth, not as noisy daily counts.
      sparkline: buckets.map((b) => countBetween(allTimes, current.start, b.end)),
      newUsers: newNow,
      previousNewUsers: newPrev,
    },
  }
}

export interface AnalyticsKpiValues {
  sessions: KpiValue
  avgSessionSeconds: KpiValue
  bounceRate: KpiValue
  conversionRate: KpiValue
}

export function computeAnalyticsKpis(
  metrics: readonly DailyMetric[],
  range: DateRangeKey,
  days: number,
): AnalyticsKpiValues {
  const current = getRangeBounds(days)
  const previous = getRangeBounds(days, 1)
  const buckets = sparklineBuckets(range)

  const totals = (start: Date, end: Date) => {
    const sessions = sumMetric(metrics, 'sessions', start, end)
    const safe = Math.max(sessions, 1)
    return {
      sessions,
      avgSeconds: sumMetric(metrics, 'sessionSeconds', start, end) / safe,
      bounce: (sumMetric(metrics, 'bouncedSessions', start, end) / safe) * 100,
      conversion: (sumMetric(metrics, 'conversions', start, end) / safe) * 100,
    }
  }

  const now = totals(current.start, current.end)
  const prev = totals(previous.start, previous.end)
  const perBucket = buckets.map((b) => totals(b.start, b.end))

  const build = (key: keyof typeof now): KpiValue => ({
    current: now[key],
    previous: prev[key],
    change: percentChange(now[key], prev[key]),
    sparkline: perBucket.map((bucket) => bucket[key]),
  })

  return {
    sessions: build('sessions'),
    avgSessionSeconds: build('avgSeconds'),
    bounceRate: build('bounce'),
    conversionRate: build('conversion'),
  }
}

/* ------------------------------------------------------------------ */
/*  Chart series                                                       */
/* ------------------------------------------------------------------ */

/** Cumulative total & active users at the end of each of the last `months` months. */
export function computeUserGrowth(users: readonly User[], months = 12): UserGrowthPoint[] {
  const allTimes = joinTimes(users)
  const activeTimes = joinTimes(users, (user) => user.status === 'Active')
  return monthlyBuckets(months).map((bucket) => ({
    label: bucket.label,
    fullLabel: bucket.fullLabel,
    users: countBefore(allTimes, bucket.end.getTime()),
    activeUsers: countBefore(activeTimes, bucket.end.getTime()),
    newUsers: countBetween(allTimes, bucket.start, bucket.end),
  }))
}

export function computeRevenueSeries(metrics: readonly DailyMetric[], granularity: RevenueGranularity): RevenuePoint[] {
  const buckets = granularity === 'monthly' ? monthlyBuckets(6) : weeklyBuckets(8)
  const limit = endOfToday().getTime()
  return buckets.map((bucket) => ({
    label: bucket.label,
    fullLabel: bucket.fullLabel,
    revenue: sumMetric(metrics, 'revenue', bucket.start, bucket.end),
    orders: sumMetric(metrics, 'orders', bucket.start, bucket.end),
    partial: bucket.end.getTime() > limit,
  }))
}

export function computeTrafficSeries(metrics: readonly DailyMetric[], range: DateRangeKey): TrafficPoint[] {
  return bucketsForRange(range).map((bucket) => ({
    label: bucket.label,
    fullLabel: bucket.fullLabel,
    sessions: sumMetric(metrics, 'sessions', bucket.start, bucket.end),
    visitors: sumMetric(metrics, 'visitors', bucket.start, bucket.end),
  }))
}

const ROLE_ORDER: readonly ApiUserRole[] = ['user', 'admin', 'moderator']

export function computeDistribution(users: readonly User[], dimension: DistributionDimension): DistributionSlice[] {
  if (dimension === 'status') {
    return USER_STATUSES.map((status) => ({
      key: status,
      name: status,
      value: users.filter((user) => user.status === status).length,
      fill: STATUS_COLORS[status],
    }))
  }

  if (dimension === 'role') {
    return ROLE_ORDER.map((role) => ({
      key: role,
      name: capitalize(role),
      value: users.filter((user) => user.role === role).length,
      fill: ROLE_COLORS[role],
    }))
  }

  const counts = new Map<string, number>()
  for (const user of users) counts.set(user.gender, (counts.get(user.gender) ?? 0) + 1)
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([gender, value]) => ({
      key: gender,
      name: capitalize(gender),
      value,
      fill: GENDER_COLORS[gender] ?? SERIES.violet,
    }))
}

/* ------------------------------------------------------------------ */
/*  Audience breakdowns (live API data)                                */
/* ------------------------------------------------------------------ */

export interface DepartmentStat {
  name: string
  total: number
  active: number
  inactive: number
  pending: number
  share: number
}

export function computeDepartmentStats(users: readonly User[]): DepartmentStat[] {
  const map = new Map<string, DepartmentStat>()
  for (const user of users) {
    const entry = map.get(user.department) ?? {
      name: user.department,
      total: 0,
      active: 0,
      inactive: 0,
      pending: 0,
      share: 0,
    }
    entry.total += 1
    if (user.status === 'Active') entry.active += 1
    else if (user.status === 'Inactive') entry.inactive += 1
    else entry.pending += 1
    map.set(user.department, entry)
  }
  const total = Math.max(users.length, 1)
  return [...map.values()]
    .map((entry) => ({ ...entry, share: (entry.total / total) * 100 }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
}

const AGE_BANDS: ReadonlyArray<[string, number, number]> = [
  ['18–24', 18, 24],
  ['25–34', 25, 34],
  ['35–44', 35, 44],
  ['45–54', 45, 54],
  ['55+', 55, Number.POSITIVE_INFINITY],
]

export function computeAgeDistribution(users: readonly User[]): SeriesPoint[] {
  return AGE_BANDS.map(([label, min, max]) => ({
    label,
    fullLabel: `Age ${label}`,
    value: users.filter((user) => user.age >= min && user.age <= max).length,
  }))
}

export function computeTopLocations(users: readonly User[], limit = 6): ShareItem[] {
  const counts = new Map<string, number>()
  for (const user of users) {
    if (!user.state) continue
    counts.set(user.state, (counts.get(user.state) ?? 0) + 1)
  }
  const total = Math.max(users.length, 1)
  return [...counts.entries()]
    .sort(([aName, a], [bName, b]) => b - a || aName.localeCompare(bName))
    .slice(0, limit)
    .map(([name, value]) => ({ name, value, share: (value / total) * 100 }))
}

export function averageAge(users: readonly User[]): number {
  if (users.length === 0) return 0
  return users.reduce((sum, user) => sum + user.age, 0) / users.length
}

/* ------------------------------------------------------------------ */
/*  Devices (mock)                                                     */
/* ------------------------------------------------------------------ */

export interface DeviceStat extends ShareItem {
  avgSeconds: number
  bounceRate: number
}

export function computeDeviceBreakdown(metrics: readonly DailyMetric[], range: DateRangeKey, days: number): DeviceStat[] {
  const { start, end } = getRangeBounds(days)
  const sessions = sumMetric(metrics, 'sessions', start, end)
  const safe = Math.max(sessions, 1)
  const avgSeconds = sumMetric(metrics, 'sessionSeconds', start, end) / safe
  const bounceRate = (sumMetric(metrics, 'bouncedSessions', start, end) / safe) * 100
  return getDeviceSplit(sessions, range).map((device) => {
    const profile = DEVICE_PROFILE[device.name] ?? { sessionFactor: 1, bounceFactor: 1 }
    return {
      ...device,
      avgSeconds: avgSeconds * profile.sessionFactor,
      bounceRate: bounceRate * profile.bounceFactor,
    }
  })
}

/* ------------------------------------------------------------------ */
/*  Funnel (mock traffic → conversion)                                 */
/* ------------------------------------------------------------------ */

export interface FunnelStage {
  name: string
  value: number
  /** Share of the first stage. */
  share: number
  /** Conversion from the previous stage. */
  stepRate: number | null
  fill: string
}

export function computeFunnel(metrics: readonly DailyMetric[], days: number): FunnelStage[] {
  const { start, end } = getRangeBounds(days)
  const visitors = sumMetric(metrics, 'visitors', start, end)
  const signups = Math.round(visitors * FUNNEL_RATIOS.signupPerVisitor)
  const activated = Math.round(signups * FUNNEL_RATIOS.activatedPerSignup)
  const paid = Math.min(activated, sumMetric(metrics, 'conversions', start, end))

  const raw: Array<[string, number]> = [
    ['Visitors', visitors],
    ['Sign-ups', signups],
    ['Activated', activated],
    ['Paying customers', paid],
  ]
  const top = Math.max(visitors, 1)
  return raw.map(([name, value], index) => {
    const prev = index > 0 ? raw[index - 1]?.[1] : undefined
    return {
      name,
      value,
      share: (value / top) * 100,
      stepRate: prev ? (value / prev) * 100 : null,
      // Darkest step for the largest stage, lightening as the funnel narrows.
      fill: BLUE_RAMP[BLUE_RAMP.length - 1 - index] ?? SERIES.blue,
    }
  })
}
