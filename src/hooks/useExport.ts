import { useCallback, useContext } from 'react'
import { ExportHistoryContext, type ExportHistoryContextValue } from '../context/contexts'
import { exportReportTable, exportUsers, type ReportTable } from '../services/reportService'
import type { ExportRecord } from '../types/common'
import type { User } from '../types/user'
import { useToast } from './useToast'

export function useExportHistory(): ExportHistoryContextValue {
  const context = useContext(ExportHistoryContext)
  if (!context) throw new Error('useExportHistory must be used inside <ExportHistoryProvider>')
  return context
}

/**
 * CSV export helpers that also record history and show feedback toasts.
 * Every export entry point in the app goes through here.
 */
export function useCsvExport() {
  const { addRecord } = useExportHistory()
  const { notify } = useToast()

  const run = useCallback(
    (name: string, rowCount: number, task: () => ExportRecord): boolean => {
      if (rowCount === 0) {
        notify({ variant: 'info', title: 'Nothing to export', description: 'There are no rows matching the current view.' })
        return false
      }
      try {
        const record = task()
        addRecord(record)
        notify({
          variant: 'success',
          title: 'Export complete',
          description: `${record.fileName} · ${record.rows} rows`,
        })
        return true
      } catch (error) {
        notify({
          variant: 'error',
          title: `Could not export ${name}`,
          description: error instanceof Error ? error.message : 'Unknown error',
        })
        return false
      }
    },
    [addRecord, notify],
  )

  const exportUserList = useCallback(
    (name: string, users: readonly User[]) => run(name, users.length, () => exportUsers(name, users)),
    [run],
  )

  const exportTable = useCallback(
    (name: string, table: ReportTable) => run(name, table.rows.length, () => exportReportTable(name, table)),
    [run],
  )

  return { exportUserList, exportTable }
}
