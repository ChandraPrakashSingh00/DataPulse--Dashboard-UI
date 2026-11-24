import type { KpiAccent } from '../types/analytics'
import type { ApiUserRole, UserStatus } from '../types/user'

/**
 * Categorical series colours in fixed slot order (validated for colour-vision
 * deficiency separation against the light surface). Slot 1 is the brand blue.
 */
export const SERIES = {
  blue: '#086FFD',
  orange: '#eb6834',
  aqua: '#1baf7a',
  violet: '#6250d6',
} as const

/** Reserved status colours – always paired with a text label, never colour alone. */
export const STATUS_COLORS: Record<UserStatus, string> = {
  Active: '#0ca30c',
  Pending: '#fab219',
  Inactive: '#d03b3b',
}

/** Colour follows the entity, never its rank. */
export const ROLE_COLORS: Record<ApiUserRole, string> = {
  user: SERIES.blue,
  admin: SERIES.orange,
  moderator: SERIES.aqua,
}

export const GENDER_COLORS: Record<string, string> = {
  female: SERIES.blue,
  male: SERIES.orange,
}

/** Ordinal single-hue ramp (light → dark) for ordered stages such as a funnel. */
export const BLUE_RAMP = ['#86b6ef', '#5598e7', '#2a78d6', '#1c5cab'] as const

export const CHART = {
  grid: '#edf0f5',
  axisText: '#6b7385',
  surface: '#ffffff',
  cursor: '#c9d2df',
  fontSize: 12,
} as const

export const KPI_ACCENTS: Record<KpiAccent, { iconBg: string; iconFg: string; stroke: string }> = {
  blue: { iconBg: 'bg-primary-50', iconFg: 'text-primary-500', stroke: SERIES.blue },
  green: { iconBg: 'bg-emerald-50', iconFg: 'text-emerald-600', stroke: SERIES.aqua },
  violet: { iconBg: 'bg-violet-50', iconFg: 'text-violet-600', stroke: SERIES.violet },
  orange: { iconBg: 'bg-orange-50', iconFg: 'text-orange-500', stroke: SERIES.orange },
}
