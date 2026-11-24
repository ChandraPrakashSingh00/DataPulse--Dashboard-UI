import { createContext } from 'react'
import type { AsyncStatus, ExportRecord, ToastInput } from '../types/common'
import type { AppSettings, NotificationSettings, PlanTier, PreferenceSettings, ProfileSettings } from '../types/settings'
import type { User } from '../types/user'

/* ---------------------------- Toasts ---------------------------- */

/** Only stable callbacks live here, so calling `notify` never re-renders consumers. */
export interface ToastContextValue {
  notify: (toast: ToastInput) => void
  dismiss: (id: number) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

/* --------------------------- Settings --------------------------- */

export interface SettingsContextValue {
  settings: AppSettings
  updateProfile: (profile: ProfileSettings) => void
  updatePreferences: (preferences: Partial<PreferenceSettings>) => void
  updateNotifications: (notifications: Partial<NotificationSettings>) => void
  setPlan: (plan: PlanTier) => void
  resetSettings: () => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

/* ----------------------------- Users ---------------------------- */

export interface UsersContextValue {
  users: User[]
  /** Total reported by the API (the app fetches the first 100). */
  apiTotal: number
  status: AsyncStatus
  error: string | null
  /** True while a background refresh runs on top of already-loaded data. */
  isRefreshing: boolean
  lastUpdated: number | null
  /** Re-fetches from the API. Resolves to true on success. */
  refresh: (options?: { silent?: boolean }) => Promise<boolean>
}

export const UsersContext = createContext<UsersContextValue | null>(null)

/* ------------------------- Export history ----------------------- */

export interface ExportHistoryContextValue {
  records: ExportRecord[]
  addRecord: (record: ExportRecord) => void
  clearHistory: () => void
}

export const ExportHistoryContext = createContext<ExportHistoryContextValue | null>(null)
