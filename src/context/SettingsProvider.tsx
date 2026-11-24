import { useCallback, useMemo, type ReactNode } from 'react'
import { DEFAULT_SETTINGS } from '../data/defaultSettings'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type { AppSettings, NotificationSettings, PlanTier, PreferenceSettings, ProfileSettings } from '../types/settings'
import { SettingsContext } from './contexts'

const STORAGE_KEY = 'datapulse:settings:v1'

/** Merges stored settings over defaults so new fields survive app upgrades. */
function hydrate(stored: unknown): AppSettings {
  if (typeof stored !== 'object' || stored === null) return DEFAULT_SETTINGS
  const partial = stored as Partial<AppSettings>
  return {
    profile: { ...DEFAULT_SETTINGS.profile, ...partial.profile },
    preferences: { ...DEFAULT_SETTINGS.preferences, ...partial.preferences },
    notifications: { ...DEFAULT_SETTINGS.notifications, ...partial.notifications },
    plan: partial.plan === 'pro' ? 'pro' : 'free',
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<AppSettings>(STORAGE_KEY, DEFAULT_SETTINGS, hydrate)

  const updateProfile = useCallback(
    (profile: ProfileSettings) => setSettings((s) => ({ ...s, profile })),
    [setSettings],
  )
  const updatePreferences = useCallback(
    (preferences: Partial<PreferenceSettings>) =>
      setSettings((s) => ({ ...s, preferences: { ...s.preferences, ...preferences } })),
    [setSettings],
  )
  const updateNotifications = useCallback(
    (notifications: Partial<NotificationSettings>) =>
      setSettings((s) => ({ ...s, notifications: { ...s.notifications, ...notifications } })),
    [setSettings],
  )
  const setPlan = useCallback((plan: PlanTier) => setSettings((s) => ({ ...s, plan })), [setSettings])
  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), [setSettings])

  const value = useMemo(
    () => ({ settings, updateProfile, updatePreferences, updateNotifications, setPlan, resetSettings }),
    [settings, updateProfile, updatePreferences, updateNotifications, setPlan, resetSettings],
  )

  return <SettingsContext value={value}>{children}</SettingsContext>
}
