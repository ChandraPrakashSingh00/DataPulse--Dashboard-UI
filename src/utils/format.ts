const integerFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** 24780 → "24,780" (Indian digit grouping). */
export function formatNumber(value: number): string {
  return integerFormatter.format(value)
}

/** 482320 → "₹4,82,320". */
export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

/** 482320 → "4.8L", 12500 → "12.5K". */
export function formatCompact(value: number): string {
  return compactFormatter.format(value)
}

/** 482320 → "₹4.8L". */
export function formatCompactCurrency(value: number): string {
  return `₹${compactFormatter.format(value)}`
}

/** 12.345 → "12.3%"; with `signed` → "+12.3%". */
export function formatPercent(value: number, options: { digits?: number; signed?: boolean } = {}): string {
  const { digits = 1, signed = false } = options
  const fixed = Math.abs(value).toFixed(digits)
  if (!signed) return `${value < 0 ? '-' : ''}${fixed}%`
  if (value > 0) return `+${fixed}%`
  if (value < 0) return `−${fixed}%`
  return `${fixed}%`
}

/** ISO string or Date → "Jan 30, 2025". */
export function formatDate(value: string | Date): string {
  return dateFormatter.format(typeof value === 'string' ? new Date(value) : value)
}

export function formatDateTime(value: string | Date): string {
  return dateTimeFormatter.format(typeof value === 'string' ? new Date(value) : value)
}

export function formatTime(value: string | Date | number): string {
  return timeFormatter.format(new Date(value))
}

/** 222 → "3m 42s". */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return minutes > 0 ? `${minutes}m ${String(rest).padStart(2, '0')}s` : `${rest}s`
}

/** Minutes offset → "5 minutes ago", "yesterday", … */
export function formatRelativeMinutes(minutesAgo: number): string {
  if (minutesAgo < 1) return 'just now'
  if (minutesAgo < 60) return relativeFormatter.format(-Math.round(minutesAgo), 'minute')
  const hours = minutesAgo / 60
  if (hours < 24) return relativeFormatter.format(-Math.round(hours), 'hour')
  return relativeFormatter.format(-Math.round(hours / 24), 'day')
}

/** Timestamp → relative phrase from now. */
export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  return formatRelativeMinutes((now - timestamp) / 60000)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** "Emily Johnson" → "EJ". */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return `${first}${last}`.toUpperCase()
}

/** Percentage change from `previous` to `current`; null when there is no baseline. */
export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(previous) || previous === 0) return null
  return ((current - previous) / previous) * 100
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
