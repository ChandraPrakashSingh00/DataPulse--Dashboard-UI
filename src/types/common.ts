import type { LucideIcon } from 'lucide-react'

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export type ToastVariant = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  variant: ToastVariant
  title: string
  description?: string
}

export type ToastInput = Omit<Toast, 'id'>

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  description: string
}

export interface AppNotification {
  id: string
  title: string
  description: string
  /** Minutes before "now" the notification was created. */
  minutesAgo: number
  read: boolean
  kind: 'user' | 'report' | 'system' | 'revenue'
}

/** Column definition for the CSV exporter. */
export interface CsvColumn<T> {
  header: string
  value: (row: T) => string | number | boolean | null | undefined
}

export type ReportSource = 'live' | 'mock'

export interface ExportRecord {
  id: string
  reportName: string
  fileName: string
  rows: number
  sizeBytes: number
  createdAt: string
}

/** Normalised error thrown by the service layer. */
export interface ServiceError {
  message: string
  status?: number
  retryable: boolean
}
