import { memo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
} from 'recharts'
import { CHART, SERIES } from '../../constants/chartTheme'
import type { RevenuePoint } from '../../types/analytics'
import { formatCompactCurrency, formatCurrency, formatNumber } from '../../utils/format'
import { ChartTooltip } from './ChartTooltip'

interface RevenueChartProps {
  data: RevenuePoint[]
  animate?: boolean
}

/** The in-progress period is drawn lighter so a partial month isn't read as a drop. */
function RevenueBar(props: BarShapeProps) {
  const { x, y, width, height, payload } = props
  const partial = Boolean((payload as RevenuePoint | undefined)?.partial)
  return (
    <Rectangle
      x={x}
      y={y}
      width={width}
      height={height}
      radius={[4, 4, 0, 0]}
      fill={SERIES.blue}
      fillOpacity={partial ? 0.45 : 1}
    />
  )
}

export const RevenueChart = memo(function RevenueChart({ data, animate = true }: RevenueChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: -4 }} barCategoryGap="28%">
        <CartesianGrid stroke={CHART.grid} vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          tickMargin={10}
          interval={0}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
          width={52}
        />
        <Tooltip
          cursor={{ fill: 'rgba(8, 111, 253, 0.06)' }}
          content={
            <ChartTooltip
              valueFormatter={(value) => formatCurrency(value)}
              footer={(datum) =>
                `${formatNumber(Number(datum.orders ?? 0))} orders${datum.partial ? ' · period to date' : ''}`
              }
            />
          }
        />
        <Bar
          dataKey="revenue"
          name="Revenue"
          fill={SERIES.blue}
          maxBarSize={28}
          shape={RevenueBar}
          isAnimationActive={animate}
        />
      </BarChart>
    </ResponsiveContainer>
  )
})
