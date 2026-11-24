import type { DateRangeKey } from './analytics'

export interface ProfileSettings {
  fullName: string
  email: string
  jobTitle: string
  department: string
}

export interface PreferenceSettings {
  defaultRange: DateRangeKey
  autoRefresh: boolean
  chartAnimations: boolean
}

export interface NotificationSettings {
  newUserAlerts: boolean
  weeklyDigest: boolean
  reportReady: boolean
  productUpdates: boolean
}

export type PlanTier = 'free' | 'pro'

export interface AppSettings {
  profile: ProfileSettings
  preferences: PreferenceSettings
  notifications: NotificationSettings
  plan: PlanTier
}
