import type { AppSettings } from '../types/settings'

export const DEFAULT_SETTINGS: AppSettings = {
  profile: {
    fullName: 'Rahul Sharma',
    email: 'rahul.sharma@datapulse.io',
    jobTitle: 'Product Analyst',
    department: 'Product Management',
  },
  preferences: {
    defaultRange: '30d',
    autoRefresh: false,
    chartAnimations: true,
  },
  notifications: {
    newUserAlerts: true,
    weeklyDigest: true,
    reportReady: true,
    productUpdates: false,
  },
  plan: 'free',
}
