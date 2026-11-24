import type { ReactNode } from 'react'

interface TooltipEntry {
  name?: string | number
  value?: unknown
  color?: string
  dataKey?: unknown
  payload?: unknown
}

interface ChartTooltipProps {
  /* Injected by Recharts */
  active?: boolean
  payload?: ReadonlyArray<TooltipEntry>
  label?: string | number
  /* Our options */
  valueFormatter?: (value: number, name: string) => string
  /** Extra line under the title, computed from the hovered datum. */
  footer?: (datum: Record<string, unknown>) => ReactNode
}

/**
 * Shared tooltip card for every Recharts chart. Uses `fullLabel` from the datum
 * when present, so axes can stay terse ("Jan") while tooltips read "January 2026".
 */
export function ChartTooltip({ active, payload, label, valueFormatter, footer }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const datum = (payload[0]?.payload ?? {}) as Record<string, unknown>
  const title = typeof datum.fullLabel === 'string' ? datum.fullLabel : String(label ?? '')

  return (
    <div className="min-w-40 rounded-xl border border-line bg-white/95 px-3.5 py-2.5 shadow-pop backdrop-blur-sm">
      <p className="mb-1.5 text-xs font-semibold text-muted">{title}</p>
      <ul className="space-y-1">
        {payload.map((entry) => {
          const name = String(entry.name ?? entry.dataKey ?? '')
          const numeric = typeof entry.value === 'number' ? entry.value : Number(entry.value)
          return (
            <li key={name} className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden />
                {name}
              </span>
              <span className="tabular font-bold text-ink">
                {valueFormatter && Number.isFinite(numeric) ? valueFormatter(numeric, name) : String(entry.value)}
              </span>
            </li>
          )
        })}
      </ul>
      {footer && <div className="mt-1.5 border-t border-line pt-1.5 text-xs text-muted">{footer(datum)}</div>}
    </div>
  )
}
