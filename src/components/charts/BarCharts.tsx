import { memo } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART, SERIES } from '../../constants/chartTheme'
import { formatNumber } from '../../utils/format'
import { ChartTooltip } from './ChartTooltip'

interface BarDatum {
  label: string
  fullLabel?: string
  value: number
}

interface BarChartProps {
  data: BarDatum[]
  seriesName: string
  animate?: boolean
  color?: string
}

/** Vertical columns with the value printed on each cap (few bars, so every label fits). */
export const ColumnChart = memo(function ColumnChart({
  data,
  seriesName,
  animate = true,
  color = SERIES.blue,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 24, right: 8, bottom: 0, left: -16 }} barCategoryGap="30%">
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
          allowDecimals={false}
          width={40}
        />
        <Tooltip
          cursor={{ fill: 'rgba(8, 111, 253, 0.06)' }}
          content={<ChartTooltip valueFormatter={(value) => formatNumber(value)} />}
        />
        <Bar
          dataKey="value"
          name={seriesName}
          fill={color}
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
          isAnimationActive={animate}
        >
          <LabelList dataKey="value" position="top" offset={8} fill={CHART.axisText} fontSize={12} fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
})

/** Horizontal bars for long category names (e.g. departments), value at each bar tip. */
export const HorizontalBarChart = memo(function HorizontalBarChart({
  data,
  seriesName,
  animate = true,
  color = SERIES.blue,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 36, bottom: 0, left: 0 }} barCategoryGap="26%">
        <CartesianGrid stroke={CHART.grid} horizontal={false} />
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART.axisText, fontSize: CHART.fontSize }}
          width={150}
          interval={0}
        />
        <Tooltip
          cursor={{ fill: 'rgba(8, 111, 253, 0.06)' }}
          content={<ChartTooltip valueFormatter={(value) => formatNumber(value)} />}
        />
        <Bar
          dataKey="value"
          name={seriesName}
          fill={color}
          radius={[0, 4, 4, 0]}
          maxBarSize={16}
          isAnimationActive={animate}
        >
          <LabelList dataKey="value" position="right" offset={8} fill={CHART.axisText} fontSize={12} fontWeight={600} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
})
