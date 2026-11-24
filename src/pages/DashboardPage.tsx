import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { ChartSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import { DashboardExportMenu } from '../components/dashboard/DashboardExportMenu'
import { DistributionCard, RevenueCard, UserGrowthCard } from '../components/dashboard/ChartCards'
import { InsightsCard } from '../components/dashboard/InsightsCard'
import { KpiGrid, KpiGridSkeleton } from '../components/dashboard/KpiCard'
import { RecentUsersSection } from '../components/dashboard/RecentUsersSection'
import { Card } from '../components/ui/Card'
import { LastUpdated, RefreshButton } from '../components/ui/DataStatus'
import { PageHeader } from '../components/ui/PageHeader'
import { Select } from '../components/ui/Select'
import { ErrorState } from '../components/ui/StateViews'
import { DATE_RANGES, getDateRange } from '../constants/dateRanges'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useDashboardKpis, useDailyMetrics } from '../hooks/useMetrics'
import { useChartAnimation, useSettings } from '../hooks/useSettings'
import { useUsers } from '../hooks/useUsers'
import type { DateRangeKey } from '../types/analytics'

const RANGE_OPTIONS = DATE_RANGES.map((range) => ({ value: range.key, label: range.label }))

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <KpiGridSkeleton />
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="h-[360px] p-6 lg:col-span-12 xl:col-span-5">
          <ChartSkeleton />
        </Card>
        <Card className="h-[360px] p-6 lg:col-span-7 xl:col-span-4">
          <ChartSkeleton />
        </Card>
        <Card className="h-[360px] p-6 lg:col-span-5 xl:col-span-3">
          <ChartSkeleton />
        </Card>
      </div>
      <Card className="pt-4">
        <TableSkeleton rows={5} columns={6} />
      </Card>
    </div>
  )
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { settings } = useSettings()
  const [rangeKey, setRangeKey] = useState<DateRangeKey>(settings.preferences.defaultRange)
  const { users, status, error, refresh, isRefreshing } = useUsers()
  const metrics = useDailyMetrics()
  const animate = useChartAnimation()
  const kpis = useDashboardKpis(users, rangeKey)
  const ready = status === 'success'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            Here’s what’s happening with your data today.
            <LastUpdated />
          </span>
        }
        actions={
          <>
            <Select
              label="Date range"
              hideLabel
              icon={CalendarDays}
              options={RANGE_OPTIONS}
              value={rangeKey}
              onChange={setRangeKey}
              className="w-44"
            />
            <DashboardExportMenu
              users={users}
              kpis={kpis}
              rangeLabel={getDateRange(rangeKey).label}
              disabled={!ready}
            />
            <RefreshButton />
          </>
        }
      />

      {status === 'error' && (
        <Card>
          <ErrorState
            title="We couldn’t load your dashboard"
            message={error ?? 'Unknown error'}
            onRetry={() => void refresh()}
            retrying={isRefreshing}
          />
        </Card>
      )}

      {(status === 'loading' || status === 'idle') && <DashboardSkeleton />}

      {ready && (
        <>
          <KpiGrid metrics={kpis} animate={animate} />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <UserGrowthCard users={users} animate={animate} className="lg:col-span-12 xl:col-span-5" />
            <RevenueCard metrics={metrics} animate={animate} className="lg:col-span-7 xl:col-span-4" />
            <DistributionCard users={users} animate={animate} className="lg:col-span-5 xl:col-span-3" />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <RecentUsersSection users={users} aside={<InsightsCard />} />
          </div>

          <p className="text-center text-xs text-muted">
            Users, departments and roles come live from the DummyJSON API · status & join dates are simulated per user ·
            revenue is mock data.
          </p>
        </>
      )}
    </div>
  )
}
