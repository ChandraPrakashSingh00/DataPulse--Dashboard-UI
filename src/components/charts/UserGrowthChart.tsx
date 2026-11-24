import { memo } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART, SERIES } from '../../constants/chartTheme'
import type { UserGrowthPoint } from '../../types/analytics'
import { formatCompact, formatNumber } from '../../utils/format'
import { ChartTooltip } from './ChartTooltip'

interface UserGrowthChartProps {
  data: UserGrowthPoint[]
  animate?: boolean
}

const DOT = { r: 4, strokeWidth: 2, stroke: CHART.surface }
const ACTIVE_DOT = { r: 6, strokeWidth: 2, stroke: CHART.surface }

export const UserGrowthChart = memo(function UserGrowthChart({ data, animate = true }: UserGrowthChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id="growth-users" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES.blue} stopOpacity={0.16} />
            <stop offset="100%" stopColor={SERIES.blue} stopOpacity={0.01} />
          </linearGradient>
          <linearGradient id="growth-active" x1="0" y1="0" x2="0" y2="1">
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
          minTickGap={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          tickFormatter={(value: number) => formatCompact(value)}
          allowDecimals={false}
          width={44}
        />
        <Tooltip
          cursor={{ stroke: CHART.cursor, strokeWidth: 1 }}
          content={<ChartTooltip valueFormatter={(value) => formatNumber(value)} />}
        />
        <Area
          type="monotone"
          name="Users"
          dataKey="users"
          stroke={SERIES.blue}
          strokeWidth={2}
          fill="url(#growth-users)"
          dot={{ ...DOT, fill: SERIES.blue }}
          activeDot={{ ...ACTIVE_DOT, fill: SERIES.blue }}
          isAnimationActive={animate}
        />
        <Area
          type="monotone"
          name="Active users"
          dataKey="activeUsers"
          stroke={SERIES.aqua}
          strokeWidth={2}
          fill="url(#growth-active)"
          dot={{ ...DOT, fill: SERIES.aqua }}
          activeDot={{ ...ACTIVE_DOT, fill: SERIES.aqua }}
          isAnimationActive={animate}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
})
