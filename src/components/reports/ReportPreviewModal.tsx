import { Download } from 'lucide-react'
import type { ReportTable } from '../../services/reportService'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

const PREVIEW_ROWS = 10

interface ReportPreviewModalProps {
  open: boolean
  title: string
  table: ReportTable | null
  onClose: () => void
  onDownload: () => void
}

export function ReportPreviewModal({ open, title, table, onClose, onDownload }: ReportPreviewModalProps) {
  const rows = table?.rows.slice(0, PREVIEW_ROWS) ?? []
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={title}
      description={
        table
          ? `Previewing ${rows.length} of ${table.rows.length} rows · ${table.columns.length} columns`
          : undefined
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button leftIcon={Download} onClick={onDownload} disabled={!table || table.rows.length === 0}>
            Download CSV
          </Button>
        </>
      }
    >
      {table && table.rows.length > 0 ? (
        <div className="scrollbar-thin -mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-max text-left text-sm">
            <thead>
              <tr className="border-y border-line bg-slate-50">
                {table.columns.map((column) => (
                  <th key={column} scope="col" className="px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-ink-soft first:pl-5 sm:first:pl-6">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-slate-50/70">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="tabular max-w-[260px] truncate px-4 py-2.5 whitespace-nowrap text-ink-soft first:pl-5 first:font-semibold first:text-ink sm:first:pl-6"
                    >
                      {typeof cell === 'number' ? cell.toLocaleString('en-IN') : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted">This report has no rows yet.</p>
      )}
    </Modal>
  )
}
