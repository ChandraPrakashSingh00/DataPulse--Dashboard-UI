import type { DateRangeKey, TimeBucket } from '../types/analytics'

export const DAY_MS = 86_400_000

const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short' })
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const dayMonth = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const weekdayDayMonth = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

/** Monday-based week start. */
export function startOfWeek(date: Date): Date {
  const day = (date.getDay() + 6) % 7
  return addDays(startOfDay(date), -day)
}

/** Midnight at the start of today – the anchor every time series is relative to. */
export function today(): Date {
  return startOfDay(new Date())
}

/** Exclusive end of "now" for bucketing: midnight tomorrow. */
export function endOfToday(): Date {
  return addDays(today(), 1)
}

/** Returns [start, end) for the current period of a range ending today. */
export function getRangeBounds(days: number, offsetPeriods = 0): { start: Date; end: Date } {
  const end = addDays(endOfToday(), -days * offsetPeriods)
  return { start: addDays(end, -days), end }
}

function dailyBuckets(count: number): TimeBucket[] {
  const end = endOfToday()
  return Array.from({ length: count }, (_, i) => {
    const start = addDays(end, -(count - i))
    return {
      start,
      end: addDays(start, 1),
      label: count <= 7 ? weekdayDayMonth.format(start).split(',')[0] ?? '' : dayMonth.format(start),
      fullLabel: weekdayDayMonth.format(start),
    }
  })
}

export function weeklyBuckets(count: number): TimeBucket[] {
  const currentWeek = startOfWeek(today())
  return Array.from({ length: count }, (_, i) => {
    const start = addDays(currentWeek, -7 * (count - 1 - i))
    const end = addDays(start, 7)
    return {
      start,
      end,
      label: dayMonth.format(start),
      fullLabel: `Week of ${dayMonth.format(start)}`,
    }
  })
}

export function monthlyBuckets(count: number): TimeBucket[] {
  const currentMonth = startOfMonth(today())
  return Array.from({ length: count }, (_, i) => {
    const start = addMonths(currentMonth, -(count - 1 - i))
    return {
      start,
      end: addMonths(start, 1),
      label: monthShort.format(start),
      fullLabel: monthYear.format(start),
    }
  })
}

/** Buckets that cover a dashboard date range, sized for a readable chart. */
export function bucketsForRange(range: DateRangeKey): TimeBucket[] {
  switch (range) {
    case '7d':
      return dailyBuckets(7)
    case '30d':
      return dailyBuckets(30)
    case '90d':
      return weeklyBuckets(13)
    case '12m':
      return monthlyBuckets(12)
  }
}

const SPARKLINE_PARTS: Record<Exclude<DateRangeKey, '12m'>, { days: number; parts: number }> = {
  '7d': { days: 7, parts: 7 },
  '30d': { days: 30, parts: 10 },
  '90d': { days: 90, parts: 15 },
}

/**
 * Coarser buckets for KPI sparklines: daily data over 30+ days is too spiky to
 * read at 48px tall, so ranges are split into ~10–15 equal slices.
 */
export function sparklineBuckets(range: DateRangeKey): TimeBucket[] {
  if (range === '12m') return monthlyBuckets(12)
  const { days, parts } = SPARKLINE_PARTS[range]
  const step = days / parts
  const { start } = getRangeBounds(days)
  return Array.from({ length: parts }, (_, i) => {
    const bucketStart = addDays(start, Math.round(i * step))
    const bucketEnd = addDays(start, Math.round((i + 1) * step))
    return {
      start: bucketStart,
      end: bucketEnd,
      label: dayMonth.format(bucketStart),
      fullLabel: `${dayMonth.format(bucketStart)} – ${dayMonth.format(addDays(bucketEnd, -1))}`,
    }
  })
}

export function isWithin(date: Date, start: Date, end: Date): boolean {
  const t = date.getTime()
  return t >= start.getTime() && t < end.getTime()
}
