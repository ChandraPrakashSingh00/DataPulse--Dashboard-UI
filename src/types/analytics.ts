import type { LucideIcon } from 'lucide-react'

export type DateRangeKey = '7d' | '30d' | '90d' | '12m'

export interface DateRangeOption {
  key: DateRangeKey
  label: string
  /** Short phrase used in comparisons, e.g. "previous 30 days". */
  compareLabel: string
  days: number
}

/** One calendar bucket of a time series (a day, week or month). */
export interface TimeBucket {
  start: Date
  /** Exclusive end. */
  end: Date
  label: string
  /** Long label for tooltips. */
  fullLabel: string
}

/** Mock per-day business metrics (the users API has no revenue/traffic data). */
export interface DailyMetric {
  date: Date
  revenue: number
  orders: number
  sessions: number
  visitors: number
  pageViews: number
  bouncedSessions: number
  sessionSeconds: number
  conversions: number
}

export interface SeriesPoint {
  label: string
  fullLabel: string
  value: number
}

export interface UserGrowthPoint {
  label: string
  fullLabel: string
  users: number
  activeUsers: number
  newUsers: number
}

export interface RevenuePoint {
  label: string
  fullLabel: string
  revenue: number
  orders: number
  partial: boolean
}

export interface TrafficPoint {
  label: string
  fullLabel: string
  sessions: number
  visitors: number
}

export interface DistributionSlice {
  key: string
  name: string
  value: number
  fill: string
}

export interface ShareItem {
  name: string
  value: number
  share: number
}

export type TrendDirection = 'up' | 'down' | 'flat'

export interface KpiMetric {
  id: string
  label: string
  value: string
  /** Percentage change, or null when there is no baseline. */
  change: number | null
  /** Overrides the chip text (direction/colour still follow `change`). */
  changeLabel?: string
  /** Whether an increase is good (green) or bad (red). */
  positiveIsGood: boolean
  caption: string
  icon: LucideIcon
  accent: KpiAccent
  sparkline: number[]
}

export type KpiAccent = 'blue' | 'green' | 'violet' | 'orange'

export type RevenueGranularity = 'monthly' | 'weekly'

export type DistributionDimension = 'status' | 'role' | 'gender'
