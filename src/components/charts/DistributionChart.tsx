import { memo } from 'react'
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CHART } from '../../constants/chartTheme'
import type { DistributionSlice } from '../../types/analytics'
import { formatCompact, formatNumber } from '../../utils/format'
import { ChartTooltip } from './ChartTooltip'

interface DistributionChartProps {
  data: DistributionSlice[]
  centerLabel: string
  animate?: boolean
}

/** Donut with a centred total and a legend that repeats every value (so identity is never colour-only). */
export const DistributionChart = memo(function DistributionChart({
  data,
  centerLabel,
  animate = true,
}: DistributionChartProps) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <div className="flex h-full flex-col">
      <div className="relative mx-auto aspect-square w-full max-w-[190px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(value) =>
                    `${formatNumber(value)} · ${total > 0 ? ((value / total) * 100).toFixed(0) : 0}%`
                  }
                />
              }
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="70%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke={CHART.surface}
              strokeWidth={2}
              cornerRadius={4}
              isAnimationActive={animate}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold tracking-tight text-ink">{formatCompact(total)}</span>
          <span className="text-xs font-medium text-muted">{centerLabel}</span>
        </div>
      </div>

      <ul className="mt-5 space-y-2.5">
        {data.map((slice) => (
          <li key={slice.key} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-ink-soft">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: slice.fill }} aria-hidden />
              <span className="truncate">{slice.name}</span>
            </span>
            <span className="tabular flex items-baseline gap-2">
              <span className="text-xs text-muted">{formatNumber(slice.value)}</span>
              <span className="w-10 text-right font-bold text-ink">
                {total > 0 ? `${Math.round((slice.value / total) * 100)}%` : '0%'}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
})
