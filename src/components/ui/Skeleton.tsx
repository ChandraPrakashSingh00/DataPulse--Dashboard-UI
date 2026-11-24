import type { CSSProperties } from 'react'
import { cn } from '../../utils/cn'

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div className={cn('animate-shimmer rounded-md bg-slate-200/70', className)} style={style} aria-hidden />
}

/** Placeholder rows for a table while data loads. */
export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="divide-y divide-line-soft" role="status" aria-label="Loading table">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-4 px-5 py-3.5 sm:px-6">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          {Array.from({ length: columns - 1 }, (_, col) => (
            <Skeleton key={col} className={cn('h-3.5', col === 0 ? 'w-32' : 'hidden flex-1 sm:block')} />
          ))}
        </div>
      ))}
    </div>
  )
}

const BAR_HEIGHTS = [45, 65, 55, 80, 60, 90, 70, 85] as const

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex h-full items-end gap-3 px-2 pb-6', className)} role="status" aria-label="Loading chart">
      {BAR_HEIGHTS.map((height, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-md rounded-b-none" style={{ height: `${height}%` }} />
      ))}
    </div>
  )
}
