import { memo } from 'react'
import { SERIES } from '../../constants/chartTheme'
import type { ShareItem } from '../../types/analytics'
import type { FunnelStage } from '../../services/analyticsService'
import { formatNumber, formatPercent } from '../../utils/format'

/** Ranked list with a thin meter per row – an HTML alternative to a bar chart for short lists. */
export const ShareList = memo(function ShareList({
  items,
  valueLabel,
  color = SERIES.blue,
}: {
  items: readonly ShareItem[]
  valueLabel: string
  color?: string
}) {
  const max = Math.max(...items.map((item) => item.share), 1)
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium text-ink">{item.name}</span>
            <span className="tabular shrink-0 text-ink-soft">
              <span className="font-semibold text-ink">{formatNumber(item.value)}</span>
              <span className="ml-1.5 text-xs text-muted">{formatPercent(item.share)}</span>
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-slate-100"
            role="meter"
            aria-label={`${item.name} ${valueLabel}`}
            aria-valuenow={Math.round(item.share)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{ width: `${(item.share / max) * 100}%`, backgroundColor: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
})

/** One whole split into parts – tall segmented bar with shares printed inside each block. */
export const SegmentedBar = memo(function SegmentedBar({
  items,
  colors,
  showLegend = true,
}: {
  items: readonly ShareItem[]
  colors: readonly string[]
  /** Hide when a table beside the bar already names every part. */
  showLegend?: boolean
}) {
  return (
    <div>
      <div className="flex h-7 w-full gap-0.5" role="img" aria-label={items.map((i) => `${i.name} ${formatPercent(i.share, { digits: 0 })}`).join(', ')}>
        {items.map((item, index) => (
          <div
            key={item.name}
            title={`${item.name}: ${formatNumber(item.value)} (${formatPercent(item.share)})`}
            className="flex h-full items-center rounded-[4px] px-2 text-xs font-bold text-white transition-[flex-grow] duration-700"
            style={{ flexGrow: item.share, flexBasis: 0, backgroundColor: colors[index % colors.length] }}
          >
            {item.share >= 10 && formatPercent(item.share, { digits: 0 })}
          </div>
        ))}
      </div>
      <ul className={showLegend ? 'mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3' : 'hidden'}>
        {items.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: colors[index % colors.length] }}
              aria-hidden
            />
            <span className="text-ink-soft">{item.name}</span>
            <span className="tabular ml-auto font-semibold text-ink sm:ml-1">{formatNumber(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
})

/** Conversion funnel: bar width = share of visitors; step rate shown between stages. */
export const FunnelChart = memo(function FunnelChart({ stages }: { stages: readonly FunnelStage[] }) {
  return (
    <ol className="space-y-3">
      {stages.map((stage) => (
        <li key={stage.name}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-ink">{stage.name}</span>
            <span className="tabular text-ink-soft">
              <span className="font-semibold text-ink">{formatNumber(stage.value)}</span>
              {stage.stepRate !== null && (
                <span className="ml-2 text-xs text-muted">{formatPercent(stage.stepRate)} of previous</span>
              )}
            </span>
          </div>
          <div className="h-7 overflow-hidden rounded-[4px] bg-slate-100">
            <div
              className="flex h-full items-center rounded-[4px] px-2 text-xs font-bold text-white transition-[width] duration-700 ease-out"
              style={{ width: `${Math.max(stage.share, 1.5)}%`, backgroundColor: stage.fill }}
            >
              {stage.share >= 12 && formatPercent(stage.share, { digits: stage.share >= 10 ? 0 : 1 })}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
})
