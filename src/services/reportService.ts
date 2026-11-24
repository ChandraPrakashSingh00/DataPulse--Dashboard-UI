import type { DailyMetric } from '../types/analytics'
import type { CsvColumn, ExportRecord, ReportSource } from '../types/common'
import type { User } from '../types/user'
import { buildCsvFileName, downloadCsv } from '../utils/csv'
import { monthlyBuckets } from '../utils/date'
import { formatDate, percentChange } from '../utils/format'
import { sumMetric } from '../data/mockAnalytics'
import { computeDepartmentStats, computeUserGrowth } from './analyticsService'

export type ReportCell = string | number

/** A rendered report: column headers plus rows of cells. */
export interface ReportTable {
  columns: string[]
  rows: ReportCell[][]
}

export type ReportId = 'user-directory' | 'department-summary' | 'signup-trends' | 'revenue-monthly' | 'traffic-monthly'

export interface ReportContext {
  users: readonly User[]
  metrics: readonly DailyMetric[]
}

export interface ReportDefinition {
  id: ReportId
  name: string
  description: string
  source: ReportSource
  build: (context: ReportContext) => ReportTable
}

/** Column set used for every user-list CSV (Users page, dashboard, reports). */
export const USER_CSV_COLUMNS: readonly CsvColumn<User>[] = [
  { header: 'ID', value: (u) => u.id },
  { header: 'Name', value: (u) => u.fullName },
  { header: 'Username', value: (u) => u.username },
  { header: 'Email', value: (u) => u.email },
  { header: 'Phone', value: (u) => u.phone },
  { header: 'Department', value: (u) => u.department },
  { header: 'Job Title', value: (u) => u.jobTitle },
  { header: 'Company', value: (u) => u.companyName },
  { header: 'Role', value: (u) => u.role },
  { header: 'Status', value: (u) => u.status },
  { header: 'Age', value: (u) => u.age },
  { header: 'Gender', value: (u) => u.gender },
  { header: 'City', value: (u) => u.city },
  { header: 'State', value: (u) => u.state },
  { header: 'Country', value: (u) => u.country },
  { header: 'Joined On', value: (u) => formatDate(u.joinedAt) },
]

function changeCell(current: number, previous: number): string {
  const change = percentChange(current, previous)
  return change === null ? '—' : `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`
}

export const REPORTS: readonly ReportDefinition[] = [
  {
    id: 'user-directory',
    name: 'User Directory',
    description: 'Every user with contact details, department, role, status and join date.',
    source: 'live',
    build: ({ users }) => ({
      columns: USER_CSV_COLUMNS.map((c) => c.header),
      rows: users.map((user) => USER_CSV_COLUMNS.map((c) => c.value(user) ?? '') as ReportCell[]),
    }),
  },
  {
    id: 'department-summary',
    name: 'Department Summary',
    description: 'Headcount per department split by status, with share of the total user base.',
    source: 'live',
    build: ({ users }) => ({
      columns: ['Department', 'Total Users', 'Active', 'Inactive', 'Pending', 'Share of Users'],
      rows: computeDepartmentStats(users).map((d) => [
        d.name,
        d.total,
        d.active,
        d.inactive,
        d.pending,
        `${d.share.toFixed(1)}%`,
      ]),
    }),
  },
  {
    id: 'signup-trends',
    name: 'Sign-up Trends',
    description: 'New, cumulative and active users for each of the last 12 months.',
    source: 'live',
    build: ({ users }) => {
      const growth = computeUserGrowth(users, 12)
      return {
        columns: ['Month', 'New Users', 'Cumulative Users', 'Active Users', 'MoM Growth'],
        rows: growth.map((point, i) => [
          point.fullLabel,
          point.newUsers,
          point.users,
          point.activeUsers,
          i === 0 ? '—' : changeCell(point.users, growth[i - 1]?.users ?? 0),
        ]),
      }
    },
  },
  {
    id: 'revenue-monthly',
    name: 'Revenue Report',
    description: 'Monthly revenue, orders and average order value for the last 12 months.',
    source: 'mock',
    build: ({ metrics }) => {
      const months = monthlyBuckets(12).map((bucket) => ({
        label: bucket.fullLabel,
        revenue: sumMetric(metrics, 'revenue', bucket.start, bucket.end),
        orders: sumMetric(metrics, 'orders', bucket.start, bucket.end),
      }))
      return {
        columns: ['Month', 'Revenue (INR)', 'Orders', 'Avg. Order Value (INR)', 'MoM Change'],
        rows: months.map((m, i) => [
          m.label,
          m.revenue,
          m.orders,
          m.orders > 0 ? Math.round(m.revenue / m.orders) : 0,
          i === 0 ? '—' : changeCell(m.revenue, months[i - 1]?.revenue ?? 0),
        ]),
      }
    },
  },
  {
    id: 'traffic-monthly',
    name: 'Traffic & Engagement',
    description: 'Sessions, visitors, bounce rate and conversion rate by month.',
    source: 'mock',
    build: ({ metrics }) => ({
      columns: ['Month', 'Sessions', 'Visitors', 'Page Views', 'Bounce Rate', 'Conversion Rate'],
      rows: monthlyBuckets(12).map((bucket) => {
        const sessions = sumMetric(metrics, 'sessions', bucket.start, bucket.end)
        const safe = Math.max(sessions, 1)
        return [
          bucket.fullLabel,
          sessions,
          sumMetric(metrics, 'visitors', bucket.start, bucket.end),
          sumMetric(metrics, 'pageViews', bucket.start, bucket.end),
          `${((sumMetric(metrics, 'bouncedSessions', bucket.start, bucket.end) / safe) * 100).toFixed(1)}%`,
          `${((sumMetric(metrics, 'conversions', bucket.start, bucket.end) / safe) * 100).toFixed(2)}%`,
        ]
      }),
    }),
  },
]

export function getReport(id: ReportId): ReportDefinition {
  const report = REPORTS.find((r) => r.id === id)
  if (!report) throw new Error(`Unknown report: ${id}`)
  return report
}

/** Downloads a report table as CSV and returns a history record for it. */
export function exportReportTable(name: string, table: ReportTable): ExportRecord {
  const fileName = buildCsvFileName(name)
  const columns: CsvColumn<ReportCell[]>[] = table.columns.map((header, index) => ({
    header,
    value: (row) => row[index],
  }))
  const sizeBytes = downloadCsv(fileName, table.rows, columns)
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    reportName: name,
    fileName,
    rows: table.rows.length,
    sizeBytes,
    createdAt: new Date().toISOString(),
  }
}

/** Downloads a list of users with the standard user column set. */
export function exportUsers(name: string, users: readonly User[]): ExportRecord {
  const fileName = buildCsvFileName(name)
  const sizeBytes = downloadCsv(fileName, users, USER_CSV_COLUMNS)
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    reportName: name,
    fileName,
    rows: users.length,
    sizeBytes,
    createdAt: new Date().toISOString(),
  }
}
