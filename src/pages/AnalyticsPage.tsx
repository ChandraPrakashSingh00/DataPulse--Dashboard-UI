import {
  Building,
  ChartColumn,
  ChartLine,
  Download,
  Funnel,
  Globe,
  Laptop,
  MapPin,
  Monitor,
  Smartphone,
  Tablet,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { ColumnChart, HorizontalBarChart } from '../components/charts/BarCharts'
import { ChartLegend } from '../components/charts/ChartLegend'
import { FunnelChart, SegmentedBar, ShareList } from '../components/charts/ShareCharts'
import { TrafficChart } from '../components/charts/TrafficChart'
import { KpiGrid } from '../components/dashboard/KpiCard'
import { SourceBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { ChartSkeleton } from '../components/ui/Skeleton'
import { ErrorState } from '../components/ui/StateViews'
import { SERIES } from '../constants/chartTheme'
import { DATE_RANGES, getDateRange } from '../constants/dateRanges'
import { getTrafficSources, sumMetric } from '../data/mockAnalytics'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useCsvExport } from '../hooks/useExport'
import { useAnalyticsKpis, useDailyMetrics } from '../hooks/useMetrics'
import { useChartAnimation, useSettings } from '../hooks/useSettings'
import { useUsers } from '../hooks/useUsers'
import {
  averageAge,
  computeAgeDistribution,
  computeDepartmentStats,
  computeDeviceBreakdown,
  computeFunnel,
  computeTopLocations,
  computeTrafficSeries,
} from '../services/analyticsService'
import type { DateRangeKey } from '../types/analytics'
import { getRangeBounds } from '../utils/date'
import { formatDuration, formatNumber, formatPercent } from '../utils/format'

const RANGE_OPTIONS = DATE_RANGES.map((range) => ({ value: range.key, label: range.key.toUpperCase() }))
const DEVICE_COLORS = [SERIES.blue, SERIES.orange, SERIES.aqua] as const
const DEVICE_ICONS: Record<string, LucideIcon> = { Desktop: Monitor, Mobile: Smartphone, Tablet }

function AudienceSection() {
  const { users, status, error, refresh, isRefreshing } = useUsers()
  const animate = useChartAnimation()

  const departments = useMemo(() => computeDepartmentStats(users), [users])
  const departmentBars = useMemo(
    () => departments.map((d) => ({ label: d.name, fullLabel: d.name, value: d.total })),
    [departments],
  )
  const ages = useMemo(() => computeAgeDistribution(users), [users])
  const locations = useMemo(() => computeTopLocations(users, 6), [users])
  const snapshot = useMemo(() => {
    const female = users.filter((u) => u.gender === 'female').length
    const admins = users.filter((u) => u.role === 'admin').length
    const activeShare = users.length ? (users.filter((u) => u.status === 'Active').length / users.length) * 100 : 0
    return [
      { label: 'Average age', value: averageAge(users).toFixed(1) },
      { label: 'Female users', value: formatPercent(users.length ? (female / users.length) * 100 : 0, { digits: 0 }) },
      { label: 'Active share', value: formatPercent(activeShare, { digits: 0 }) },
      { label: 'Admins', value: formatNumber(admins) },
      { label: 'Departments', value: formatNumber(departments.length) },
      { label: 'States covered', value: formatNumber(new Set(users.map((u) => u.state)).size) },
    ]
  }, [users, departments.length])

  if (status === 'error') {
    return (
      <Card>
        <ErrorState
          title="Audience data unavailable"
          message={error ?? 'Unknown error'}
          onRetry={() => void refresh()}
          retrying={isRefreshing}
        />
      </Card>
    )
  }

  if (status !== 'success') {
    return (
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="h-[420px] p-6 lg:col-span-7">
          <ChartSkeleton />
        </Card>
        <Card className="h-[420px] p-6 lg:col-span-5">
          <ChartSkeleton />
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader icon={Building} title="Users by Department" subtitle={`${departments.length} departments · ${users.length} users`} />
        <div className="px-3 pt-4 pb-4 sm:px-4" style={{ height: Math.max(260, departmentBars.length * 30 + 20) }}>
          <HorizontalBarChart data={departmentBars} seriesName="Users" animate={animate} />
        </div>
      </Card>

      <Card className="lg:col-span-5">
        <CardHeader icon={MapPin} title="Top Locations" subtitle="Users by US state" />
        <div className="px-5 pt-5 pb-6 sm:px-6">
          <ShareList items={locations} valueLabel="share of users" />
        </div>
      </Card>

      <Card className="lg:col-span-7">
        <CardHeader icon={ChartColumn} title="Age Distribution" subtitle="Number of users per age band" />
        <div className="h-64 px-3 pt-2 pb-4 sm:px-4">
          <ColumnChart data={ages} seriesName="Users" animate={animate} />
        </div>
      </Card>

      <Card className="lg:col-span-5">
        <CardHeader icon={UsersRound} title="Audience Snapshot" subtitle="Computed from the live users list" />
        <dl className="grid grid-cols-2 gap-3 px-5 pt-5 pb-6 sm:grid-cols-3 sm:px-6">
          {snapshot.map((item) => (
            <div key={item.label} className="rounded-xl bg-slate-50 px-3.5 py-3">
              <dt className="text-xs font-medium text-muted">{item.label}</dt>
              <dd className="mt-0.5 text-lg font-extrabold tracking-tight text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  )
}

export default function AnalyticsPage() {
  useDocumentTitle('Analytics')
  const { settings } = useSettings()
  const [rangeKey, setRangeKey] = useState<DateRangeKey>(settings.preferences.defaultRange)
  const range = getDateRange(rangeKey)
  const metrics = useDailyMetrics()
  const animate = useChartAnimation()
  const kpis = useAnalyticsKpis(rangeKey)
  const { exportTable } = useCsvExport()

  const traffic = useMemo(() => computeTrafficSeries(metrics, rangeKey), [metrics, rangeKey])
  const totalSessions = useMemo(() => {
    const { start, end } = getRangeBounds(range.days)
    return sumMetric(metrics, 'sessions', start, end)
  }, [metrics, range.days])
  const sources = useMemo(() => getTrafficSources(totalSessions, rangeKey), [totalSessions, rangeKey])
  const devices = useMemo(() => computeDeviceBreakdown(metrics, rangeKey, range.days), [metrics, rangeKey, range.days])
  const funnel = useMemo(() => computeFunnel(metrics, range.days), [metrics, range.days])

  const exportTraffic = () =>
    exportTable(`Traffic ${range.label}`, {
      columns: ['Period', 'Sessions', 'Unique Visitors'],
      rows: traffic.map((point) => [point.fullLabel, point.sessions, point.visitors]),
    })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Traffic, engagement and audience insights."
        actions={
          <>
            <SegmentedControl label="Date range" size="md" options={RANGE_OPTIONS} value={rangeKey} onChange={setRangeKey} />
            <Button variant="secondary" leftIcon={Download} onClick={exportTraffic}>
              Export
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold tracking-wide text-ink-soft uppercase">Traffic & engagement</h2>
        <SourceBadge source="mock" />
      </div>

      <KpiGrid metrics={kpis} animate={animate} />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader
            icon={ChartLine}
            title="Traffic Overview"
            subtitle={range.label}
            actions={
              <ChartLegend
                items={[
                  { label: 'Sessions', color: SERIES.blue },
                  { label: 'Unique visitors', color: SERIES.aqua },
                ]}
              />
            }
          />
          <div className="h-80 px-3 pt-4 pb-4 sm:px-4">
            <TrafficChart data={traffic} animate={animate} />
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader icon={Globe} title="Traffic Sources" subtitle={`${formatNumber(totalSessions)} sessions`} />
          <div className="px-5 pt-5 pb-6 sm:px-6">
            <ShareList items={sources} valueLabel="share of sessions" />
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader icon={Funnel} title="Conversion Funnel" subtitle="From first visit to paying customer" />
          <div className="px-5 pt-5 pb-6 sm:px-6">
            <FunnelChart stages={funnel} />
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader icon={Laptop} title="Devices" subtitle="Sessions and engagement by device type" />
          <div className="px-5 pt-6 pb-2 sm:px-6">
            <SegmentedBar items={devices} colors={DEVICE_COLORS} showLegend={false} />
          </div>
          <div className="scrollbar-thin overflow-x-auto px-2 pb-3 sm:px-3">
            <table className="w-full min-w-[360px] text-left text-sm">
              <caption className="sr-only">Device breakdown</caption>
              <thead>
                <tr className="text-xs font-semibold text-muted">
                  <th scope="col" className="px-3 py-2.5">Device</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Sessions</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Avg. session</th>
                  <th scope="col" className="px-3 py-2.5 text-right">Bounce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {devices.map((device, index) => {
                  const Icon = DEVICE_ICONS[device.name] ?? Monitor
                  return (
                    <tr key={device.name}>
                      <td className="px-3 py-3">
                        <span className="flex items-center gap-2.5 font-semibold text-ink">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: DEVICE_COLORS[index % DEVICE_COLORS.length] }}
                            aria-hidden
                          />
                          <Icon size={16} className="text-muted" aria-hidden />
                          {device.name}
                        </span>
                      </td>
                      <td className="tabular px-3 py-3 text-right text-ink-soft">
                        {formatNumber(device.value)}
                        <span className="ml-1.5 text-xs text-muted">{formatPercent(device.share, { digits: 0 })}</span>
                      </td>
                      <td className="tabular px-3 py-3 text-right text-ink-soft">{formatDuration(device.avgSeconds)}</td>
                      <td className="tabular px-3 py-3 text-right text-ink-soft">{formatPercent(device.bounceRate)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <h2 className="text-sm font-bold tracking-wide text-ink-soft uppercase">Audience</h2>
        <SourceBadge source="live" />
      </div>

      <AudienceSection />
    </div>
  )
}
