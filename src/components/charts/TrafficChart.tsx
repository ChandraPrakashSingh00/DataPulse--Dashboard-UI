import { memo } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART, SERIES } from '../../constants/chartTheme'
import type { TrafficPoint } from '../../types/analytics'
import { formatCompact, formatNumber } from '../../utils/format'
import { ChartTooltip } from './ChartTooltip'

interface TrafficChartProps {
  data: TrafficPoint[]
  animate?: boolean
}

export const TrafficChart = memo(function TrafficChart({ data, animate = true }: TrafficChartProps) {
  const showDots = data.length <= 13
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id="traffic-sessions" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES.blue} stopOpacity={0.16} />
            <stop offset="100%" stopColor={SERIES.blue} stopOpacity={0.01} />
          </linearGradient>
          <linearGradient id="traffic-visitors" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES.aqua} stopOpacity={0.1} />
            <stop offset="100%" stopColor={SERIES.aqua} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          tickMargin={10}
          interval="equidistantPreserveEnd"
          minTickGap={10}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          tickFormatter={(value: number) => formatCompact(value)}
          width={48}
        />
        <Tooltip
          cursor={{ stroke: CHART.cursor, strokeWidth: 1 }}
          content={<ChartTooltip valueFormatter={(value) => formatNumber(value)} />}
        />
        <Area
          type="monotone"
          name="Sessions"
          dataKey="sessions"
          stroke={SERIES.blue}
          strokeWidth={2}
          fill="url(#traffic-sessions)"
          dot={showDots ? { r: 4, strokeWidth: 2, stroke: CHART.surface, fill: SERIES.blue } : false}
          activeDot={{ r: 6, strokeWidth: 2, stroke: CHART.surface, fill: SERIES.blue }}
          isAnimationActive={animate}
        />
        <Area
          type="monotone"
          name="Unique visitors"
          dataKey="visitors"
          stroke={SERIES.aqua}
          strokeWidth={2}
          fill="url(#traffic-visitors)"
          dot={showDots ? { r: 4, strokeWidth: 2, stroke: CHART.surface, fill: SERIES.aqua } : false}
          activeDot={{ r: 6, strokeWidth: 2, stroke: CHART.surface, fill: SERIES.aqua }}
          isAnimationActive={animate}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
})
