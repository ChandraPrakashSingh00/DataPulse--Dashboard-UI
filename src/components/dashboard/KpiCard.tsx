import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { memo } from 'react'
import { KPI_ACCENTS } from '../../constants/chartTheme'
import type { KpiMetric } from '../../types/analytics'
import { cn } from '../../utils/cn'
import { formatPercent } from '../../utils/format'
import { Sparkline } from '../charts/Sparkline'
import { Skeleton } from '../ui/Skeleton'

function ChangeChip({ metric }: { metric: KpiMetric }) {
  const { change, positiveIsGood, changeLabel } = metric
  if (change === null || Math.abs(change) < 0.05) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
        <Minus size={14} aria-hidden />
        {changeLabel ?? (change === null ? 'n/a' : '0.0%')}
      </span>
    )
  }
  const up = change > 0
  const good = up === positiveIsGood
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-sm font-bold',
        good ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
      )}
    >
      <Icon size={15} aria-hidden />
      <span className="sr-only">{up ? 'Up' : 'Down'} </span>
      {changeLabel ?? formatPercent(Math.abs(change))}
    </span>
  )
}

export const KpiCard = memo(function KpiCard({ metric, animate }: { metric: KpiMetric; animate: boolean }) {
  const { icon: Icon, accent } = metric
  const style = KPI_ACCENTS[accent]
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/80 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start gap-4">
        <span
          className={cn(
            'inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105',
            style.iconBg,
            style.iconFg,
          )}
        >
          <Icon size={26} strokeWidth={2.2} aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-ink-soft">{metric.label}</h3>
          <p className="mt-0.5 truncate text-[26px] leading-tight font-extrabold tracking-tight text-ink" title={metric.value}>
            {metric.value}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0 shrink-0">
          <ChangeChip metric={metric} />
          <p className="mt-1 max-w-[150px] truncate text-xs text-muted" title={metric.caption}>
            {metric.caption}
          </p>
        </div>
        <div className="w-1/2 max-w-[160px] min-w-[96px]">
          <Sparkline data={metric.sparkline} color={style.stroke} animate={animate} />
        </div>
      </div>
    </article>
  )
})

export function KpiCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line/80 bg-white p-5 shadow-card" role="status" aria-label="Loading metric">
      <div className="flex items-start gap-4">
        <Skeleton className="h-14 w-14 rounded-2xl" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-32" />
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-10 w-28" />
      </div>
    </div>
  )
}

export function KpiGrid({ metrics, animate }: { metrics: readonly KpiMetric[]; animate: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:gap-5">
      {metrics.map((metric) => (
        <KpiCard key={metric.id} metric={metric} animate={animate} />
      ))}
    </div>
  )
}

export function KpiGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:gap-5">
      {Array.from({ length: 4 }, (_, i) => (
        <KpiCardSkeleton key={i} />
      ))}
    </div>
  )
}
