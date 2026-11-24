import { CircleCheck, RefreshCw } from 'lucide-react'
import { useNow } from '../../hooks/useMetrics'
import { useUsers } from '../../hooks/useUsers'
import { formatRelativeTime, formatTime } from '../../utils/format'
import { Button } from './Button'

/** "Live · updated 2 min ago" – shows data freshness next to page titles. */
export function LastUpdated() {
  const { lastUpdated, status } = useUsers()
  const now = useNow()
  if (status !== 'success' || lastUpdated === null) return null
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted" title={`Fetched at ${formatTime(lastUpdated)}`}>
      <CircleCheck size={13} className="text-emerald-600" aria-hidden />
      Live data · updated {formatRelativeTime(lastUpdated, now)}
    </span>
  )
}

/** Refresh button wired to the shared users store. */
export function RefreshButton({ label = 'Refresh' }: { label?: string }) {
  const { refresh, isRefreshing, status } = useUsers()
  const busy = isRefreshing || status === 'loading'
  return (
    <Button
      variant="outline"
      leftIcon={RefreshCw}
      loading={busy}
      spinIcon
      onClick={() => void refresh()}
      aria-label={busy ? 'Refreshing data' : 'Refresh data'}
      title="Re-fetch users from the API"
      className="max-sm:w-10 max-sm:px-0"
    >
      {/* Icon-only on phones so header actions fit on one row. */}
      <span className="max-sm:sr-only">{busy ? 'Refreshing…' : label}</span>
    </Button>
  )
}
