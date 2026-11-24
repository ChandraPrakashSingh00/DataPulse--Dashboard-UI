import { ChartColumn, ChartLine, ChartPie } from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { SERIES } from '../../constants/chartTheme'
import { computeDistribution, computeRevenueSeries, computeUserGrowth } from '../../services/analyticsService'
import type { DailyMetric, DistributionDimension, RevenueGranularity } from '../../types/analytics'
import type { User } from '../../types/user'
import { cn } from '../../utils/cn'
import { formatCompactCurrency, formatNumber } from '../../utils/format'
import { ChartLegend } from '../charts/ChartLegend'
import { DistributionChart } from '../charts/DistributionChart'
import { RevenueChart } from '../charts/RevenueChart'
import { UserGrowthChart } from '../charts/UserGrowthChart'
import { Card, CardHeader } from '../ui/Card'
import { SegmentedControl } from '../ui/SegmentedControl'
import { Select } from '../ui/Select'

export const UserGrowthCard = memo(function UserGrowthCard({
  users,
  animate,
  className,
}: {
  users: readonly User[]
  animate: boolean
  className?: string
}) {
  const data = useMemo(() => computeUserGrowth(users, 12), [users])
  const last = data[data.length - 1]

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader
        icon={ChartLine}
        title="User Growth Overview"
        subtitle="Cumulative sign-ups · last 12 months"
        actions={
          <ChartLegend
            items={[
              { label: 'Users', color: SERIES.blue, value: last ? formatNumber(last.users) : undefined },
              { label: 'Active Users', color: SERIES.aqua, value: last ? formatNumber(last.activeUsers) : undefined },
            ]}
          />
        }
      />
      <div className="min-h-72 flex-1 px-3 pt-4 pb-4 sm:px-4">
        <UserGrowthChart data={data} animate={animate} />
      </div>
    </Card>
  )
})

const GRANULARITY_OPTIONS = [
  { value: 'monthly' as const, label: 'Monthly' },
  { value: 'weekly' as const, label: 'Weekly' },
]

export const RevenueCard = memo(function RevenueCard({
  metrics,
  animate,
  className,
}: {
  metrics: readonly DailyMetric[]
  animate: boolean
  className?: string
}) {
  const [granularity, setGranularity] = useState<RevenueGranularity>('monthly')
  const data = useMemo(() => computeRevenueSeries(metrics, granularity), [metrics, granularity])
  const total = data.reduce((sum, point) => sum + point.revenue, 0)

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader
        icon={ChartColumn}
        title="Revenue Overview"
        subtitle={`${formatCompactCurrency(total)} · last ${granularity === 'monthly' ? '6 months' : '8 weeks'}`}
        actions={
          <Select
            label="Revenue granularity"
            hideLabel
            size="sm"
            options={GRANULARITY_OPTIONS}
            value={granularity}
            onChange={setGranularity}
            className="w-[104px]"
          />
        }
      />
      <div className="min-h-72 flex-1 px-3 pt-4 pb-4 sm:px-4">
        <RevenueChart data={data} animate={animate} />
      </div>
    </Card>
  )
})

const DIMENSION_OPTIONS = [
  { value: 'status' as const, label: 'Status' },
  { value: 'role' as const, label: 'Role' },
  { value: 'gender' as const, label: 'Gender' },
]

export const DistributionCard = memo(function DistributionCard({
  users,
  animate,
  className,
}: {
  users: readonly User[]
  animate: boolean
  className?: string
}) {
  const [dimension, setDimension] = useState<DistributionDimension>('status')
  const data = useMemo(() => computeDistribution(users, dimension), [users, dimension])

  return (
    <Card className={className}>
      <CardHeader icon={ChartPie} title="User Distribution" subtitle={`By ${dimension}`} />
      <div className="px-5 pt-3 sm:px-6">
        <SegmentedControl
          label="Distribution dimension"
          options={DIMENSION_OPTIONS}
          value={dimension}
          onChange={setDimension}
          className="w-full [&>button]:flex-1"
        />
      </div>
      <div className="px-5 pt-5 pb-5 sm:px-6">
        <DistributionChart data={data} centerLabel="Total Users" animate={animate} />
      </div>
    </Card>
  )
})
