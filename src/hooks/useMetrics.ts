import { Activity, IndianRupee, MousePointerClick, Target, Timer, TrendingUp, UserCheck, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getDateRange } from '../constants/dateRanges'
import { getDailyMetrics } from '../data/mockAnalytics'
import { computeAnalyticsKpis, computeDashboardKpis } from '../services/analyticsService'
import type { DailyMetric, DateRangeKey, KpiMetric } from '../types/analytics'
import type { User } from '../types/user'
import { formatCurrency, formatDuration, formatNumber, formatPercent } from '../utils/format'

/** Seeded mock business metrics (memoised per day inside the data module). */
export function useDailyMetrics(): DailyMetric[] {
  return useMemo(() => getDailyMetrics(), [])
}

/** Re-renders every `intervalMs` so relative times ("2 min ago") stay fresh. */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])
  return now
}

function agoLabel(days: number): string {
  return days === 365 ? '12 months ago' : `${days} days ago`
}

/** KPI tiles for the dashboard: two from live users, revenue (mock), and sign-up growth (live). */
export function useDashboardKpis(users: readonly User[], rangeKey: DateRangeKey): KpiMetric[] {
  const metrics = useDailyMetrics()

  return useMemo(() => {
    const range = getDateRange(rangeKey)
    const k = computeDashboardKpis(users, metrics, rangeKey, range.days)

    return [
      {
        id: 'total-users',
        label: 'Total Users',
        value: formatNumber(k.totalUsers.current),
        change: k.totalUsers.change,
        positiveIsGood: true,
        caption: `vs ${agoLabel(range.days)}`,
        icon: Users,
        accent: 'blue',
        sparkline: k.totalUsers.sparkline,
      },
      {
        id: 'active-users',
        label: 'Active Users',
        value: formatNumber(k.activeUsers.current),
        change: k.activeUsers.change,
        positiveIsGood: true,
        caption: `vs ${agoLabel(range.days)}`,
        icon: UserCheck,
        accent: 'green',
        sparkline: k.activeUsers.sparkline,
      },
      {
        id: 'revenue',
        label: 'Total Revenue',
        value: formatCurrency(k.revenue.current),
        change: k.revenue.change,
        positiveIsGood: true,
        caption: `vs ${range.compareLabel}`,
        icon: IndianRupee,
        accent: 'violet',
        sparkline: k.revenue.sparkline,
      },
      {
        id: 'growth',
        label: 'Sign-up Growth',
        value: k.signupGrowth.change === null ? '—' : formatPercent(k.signupGrowth.change, { signed: true }),
        change: k.signupGrowth.change,
        changeLabel: `${formatNumber(k.signupGrowth.newUsers)} new`,
        positiveIsGood: true,
        caption: `vs ${formatNumber(k.signupGrowth.previousNewUsers)} in ${range.compareLabel}`,
        icon: TrendingUp,
        accent: 'orange',
        sparkline: k.signupGrowth.sparkline,
      },
    ]
  }, [users, metrics, rangeKey])
}

/** KPI tiles for the Analytics page (mock traffic metrics). */
export function useAnalyticsKpis(rangeKey: DateRangeKey): KpiMetric[] {
  const metrics = useDailyMetrics()

  return useMemo(() => {
    const range = getDateRange(rangeKey)
    const k = computeAnalyticsKpis(metrics, rangeKey, range.days)
    const caption = `vs ${range.compareLabel}`
    return [
      {
        id: 'sessions',
        label: 'Sessions',
        value: formatNumber(k.sessions.current),
        change: k.sessions.change,
        positiveIsGood: true,
        caption,
        icon: MousePointerClick,
        accent: 'blue',
        sparkline: k.sessions.sparkline,
      },
      {
        id: 'avg-session',
        label: 'Avg. Session',
        value: formatDuration(k.avgSessionSeconds.current),
        change: k.avgSessionSeconds.change,
        positiveIsGood: true,
        caption,
        icon: Timer,
        accent: 'green',
        sparkline: k.avgSessionSeconds.sparkline,
      },
      {
        id: 'bounce',
        label: 'Bounce Rate',
        value: formatPercent(k.bounceRate.current),
        change: k.bounceRate.change,
        positiveIsGood: false,
        caption,
        icon: Activity,
        accent: 'orange',
        sparkline: k.bounceRate.sparkline,
      },
      {
        id: 'conversion',
        label: 'Conversion Rate',
        value: formatPercent(k.conversionRate.current, { digits: 2 }),
        change: k.conversionRate.change,
        positiveIsGood: true,
        caption,
        icon: Target,
        accent: 'violet',
        sparkline: k.conversionRate.sparkline,
      },
    ]
  }, [metrics, rangeKey])
}
