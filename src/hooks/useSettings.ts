import { useContext } from 'react'
import { SettingsContext, type SettingsContextValue } from '../context/contexts'

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used inside <SettingsProvider>')
  return context
}

/** Whether charts should animate (user preference + OS reduced-motion setting). */
export function useChartAnimation(): boolean {
  const { settings } = useSettings()
  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return settings.preferences.chartAnimations && !prefersReduced
}
