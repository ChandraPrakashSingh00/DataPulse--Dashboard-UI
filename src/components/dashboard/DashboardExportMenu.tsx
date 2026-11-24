import { ChevronDown, Download, FileSpreadsheet, IndianRupee, Users } from 'lucide-react'
import { useCsvExport } from '../../hooks/useExport'
import { useDailyMetrics } from '../../hooks/useMetrics'
import { getReport } from '../../services/reportService'
import type { KpiMetric } from '../../types/analytics'
import type { User } from '../../types/user'
import { formatPercent } from '../../utils/format'
import { DropdownMenu, MenuItem, MenuLabel } from '../ui/DropdownMenu'

interface DashboardExportMenuProps {
  users: readonly User[]
  kpis: readonly KpiMetric[]
  rangeLabel: string
  disabled?: boolean
}

export function DashboardExportMenu({ users, kpis, rangeLabel, disabled }: DashboardExportMenuProps) {
  const { exportUserList, exportTable } = useCsvExport()
  const metrics = useDailyMetrics()

  const exportKpis = () =>
    exportTable('KPI Snapshot', {
      columns: ['Metric', 'Value', 'Change', 'Compared to', 'Period'],
      rows: kpis.map((kpi) => [
        kpi.label,
        kpi.value,
        kpi.change === null ? '—' : formatPercent(kpi.change, { signed: true }),
        kpi.caption.replace(/^vs /, ''),
        rangeLabel,
      ]),
    })

  const exportRevenue = () => {
    const report = getReport('revenue-monthly')
    exportTable(report.name, report.build({ users, metrics }))
  }

  return (
    <DropdownMenu
      label="Export options"
      width={240}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          disabled={disabled}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-muted"
        >
          <Download size={16} aria-hidden />
          Export
          <ChevronDown size={15} className={open ? 'rotate-180 transition-transform' : 'transition-transform'} aria-hidden />
        </button>
      )}
    >
      <MenuLabel>Download as CSV</MenuLabel>
      <MenuItem icon={Users} hint={users.length} onSelect={() => exportUserList('All Users', users)}>
        All users
      </MenuItem>
      <MenuItem icon={FileSpreadsheet} onSelect={exportKpis}>
        KPI snapshot
      </MenuItem>
      <MenuItem icon={IndianRupee} onSelect={exportRevenue}>
        Revenue (12 months)
      </MenuItem>
    </DropdownMenu>
  )
}
