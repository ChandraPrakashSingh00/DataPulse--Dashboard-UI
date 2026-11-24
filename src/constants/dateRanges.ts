import type { DateRangeKey, DateRangeOption } from '../types/analytics'

export const DATE_RANGES: readonly DateRangeOption[] = [
  { key: '7d', label: 'Last 7 Days', compareLabel: 'previous 7 days', days: 7 },
  { key: '30d', label: 'Last 30 Days', compareLabel: 'previous 30 days', days: 30 },
  { key: '90d', label: 'Last 90 Days', compareLabel: 'previous 90 days', days: 90 },
  { key: '12m', label: 'Last 12 Months', compareLabel: 'previous 12 months', days: 365 },
]

const BY_KEY = new Map(DATE_RANGES.map((range) => [range.key, range]))

export function getDateRange(key: DateRangeKey): DateRangeOption {
  return BY_KEY.get(key) ?? DATE_RANGES[1]!
}

export function isDateRangeKey(value: string): value is DateRangeKey {
  return BY_KEY.has(value as DateRangeKey)
}
