import {
  Building,
  CalendarDays,
  ChartLine,
  Clock,
  Download,
  Eye,
  FileDown,
  IndianRupee,
  MousePointerClick,
  Trash,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { ReportPreviewModal } from '../components/reports/ReportPreviewModal'
import { SourceBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { RefreshButton } from '../components/ui/DataStatus'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState } from '../components/ui/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useCsvExport, useExportHistory } from '../hooks/useExport'
import { useDailyMetrics } from '../hooks/useMetrics'
import { useUsers } from '../hooks/useUsers'
import { REPORTS, type ReportDefinition, type ReportId, type ReportTable } from '../services/reportService'
import { cn } from '../utils/cn'
import { formatBytes, formatDateTime, formatNumber } from '../utils/format'

const REPORT_ICONS: Record<ReportId, { icon: LucideIcon; className: string }> = {
  'user-directory': { icon: Users, className: 'bg-primary-50 text-primary-600' },
  'department-summary': { icon: Building, className: 'bg-sky-50 text-sky-600' },
  'signup-trends': { icon: ChartLine, className: 'bg-emerald-50 text-emerald-600' },
  'revenue-monthly': { icon: IndianRupee, className: 'bg-violet-50 text-violet-600' },
  'traffic-monthly': { icon: MousePointerClick, className: 'bg-orange-50 text-orange-600' },
}

function ReportCard({
  report,
  table,
  unavailableReason,
  onPreview,
  onDownload,
}: {
  report: ReportDefinition
  table: ReportTable | null
  unavailableReason: string | null
  onPreview: () => void
  onDownload: () => void
}) {
  const { icon: Icon, className } = REPORT_ICONS[report.id]
  return (
    <article className="flex flex-col rounded-2xl border border-line/80 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <span className={cn('inline-flex h-11 w-11 items-center justify-center rounded-xl', className)}>
          <Icon size={20} aria-hidden />
        </span>
        <SourceBadge source={report.source} />
      </div>
      <h3 className="mt-4 text-base font-bold text-ink">{report.name}</h3>
      <p className="mt-1 flex-1 text-sm text-ink-soft">{report.description}</p>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
        <CalendarDays size={13} aria-hidden />
        {table ? `${formatNumber(table.rows.length)} rows · ${table.columns.length} columns` : unavailableReason}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" size="md" leftIcon={Eye} onClick={onPreview} disabled={!table}>
          Preview
        </Button>
        <Button variant="soft" size="md" leftIcon={Download} onClick={onDownload} disabled={!table}>
          CSV
        </Button>
      </div>
    </article>
  )
}

export default function ReportsPage() {
  useDocumentTitle('Reports')
  const { users, status } = useUsers()
  const metrics = useDailyMetrics()
  const { exportTable } = useCsvExport()
  const { records, clearHistory } = useExportHistory()
  const [previewId, setPreviewId] = useState<ReportId | null>(null)

  // Build every report once per data change; live reports wait for the API.
  const tables = useMemo(() => {
    const map = new Map<ReportId, ReportTable>()
    for (const report of REPORTS) {
      if (report.source === 'live' && status !== 'success') continue
      map.set(report.id, report.build({ users, metrics }))
    }
    return map
  }, [users, metrics, status])

  const unavailableReason =
    status === 'error' ? 'Unavailable – users API failed' : status === 'success' ? null : 'Loading live data…'

  const previewReport = previewId ? REPORTS.find((r) => r.id === previewId) : undefined
  const previewTable = previewId ? (tables.get(previewId) ?? null) : null

  const download = (report: ReportDefinition) => {
    const table = tables.get(report.id)
    if (table) exportTable(report.name, table)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Preview and download ready-made reports as CSV."
        actions={<RefreshButton label="Refresh data" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {REPORTS.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            table={tables.get(report.id) ?? null}
            unavailableReason={unavailableReason}
            onPreview={() => setPreviewId(report.id)}
            onDownload={() => download(report)}
          />
        ))}
      </div>

      <Card>
        <CardHeader
          icon={Clock}
          title="Export History"
          subtitle="Your most recent CSV downloads (saved in this browser)"
          actions={
            <Button variant="ghost" size="sm" leftIcon={Trash} onClick={clearHistory} disabled={records.length === 0}>
              Clear history
            </Button>
          }
        />
        <div className="mt-4">
          {records.length === 0 ? (
            <EmptyState
              icon={FileDown}
              title="No exports yet"
              description="Download any report, the users table or a dashboard export and it will appear here."
            />
          ) : (
            <div className="scrollbar-thin overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">Export history</caption>
                <thead>
                  <tr className="border-y border-line bg-slate-50/80 text-xs font-semibold text-ink-soft">
                    <th scope="col" className="py-2.5 pr-4 pl-5 sm:pl-6">
                      File
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Report
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right">
                      Rows
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right">
                      Size
                    </th>
                    <th scope="col" className="py-2.5 pr-5 pl-4 sm:pr-6">
                      Exported
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 pl-5 sm:pl-6">
                        <span className="flex items-center gap-2 font-medium text-ink">
                          <FileDown size={15} className="shrink-0 text-primary-500" aria-hidden />
                          <span className="truncate">{record.fileName}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-soft">{record.reportName}</td>
                      <td className="tabular px-4 py-3 text-right text-ink-soft">{formatNumber(record.rows)}</td>
                      <td className="tabular px-4 py-3 text-right text-ink-soft">{formatBytes(record.sizeBytes)}</td>
                      <td className="py-3 pr-5 pl-4 whitespace-nowrap text-ink-soft sm:pr-6">
                        {formatDateTime(record.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="h-2" />
      </Card>

      <ReportPreviewModal
        open={previewReport !== undefined}
        title={previewReport?.name ?? ''}
        table={previewTable}
        onClose={() => setPreviewId(null)}
        onDownload={() => previewReport && download(previewReport)}
      />
    </div>
  )
}
