import { useCallback, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { ExportRecord } from '../types/common'
import { ExportHistoryContext } from './contexts'

const STORAGE_KEY = 'datapulse:export-history:v1'
const MAX_RECORDS = 25

function hydrate(stored: unknown): ExportRecord[] {
  if (!Array.isArray(stored)) return []
  return stored.filter(
    (item): item is ExportRecord =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as ExportRecord).id === 'string' &&
      typeof (item as ExportRecord).fileName === 'string',
  )
}

export function ExportHistoryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useLocalStorage<ExportRecord[]>(STORAGE_KEY, [], hydrate)

  const addRecord = useCallback(
    (record: ExportRecord) => setRecords((current) => [record, ...current].slice(0, MAX_RECORDS)),
    [setRecords],
  )
  const clearHistory = useCallback(() => setRecords([]), [setRecords])

  const value = useMemo(() => ({ records, addRecord, clearHistory }), [records, addRecord, clearHistory])

  return <ExportHistoryContext value={value}>{children}</ExportHistoryContext>
}
