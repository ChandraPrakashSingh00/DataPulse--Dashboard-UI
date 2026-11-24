import { cn } from '../../utils/cn'

export interface LegendItem {
  label: string
  color: string
  value?: string
  /** 'dot' for areas/bars, 'line' for line series. */
  shape?: 'dot' | 'line'
}

/** HTML legend – text stays in ink colours; only the key mark carries the series colour. */
export function ChartLegend({ items, className }: { items: readonly LegendItem[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-sm text-ink-soft">
          <span
            aria-hidden
            className={cn('shrink-0', item.shape === 'line' ? 'h-0.5 w-4 rounded-full' : 'h-2.5 w-2.5 rounded-full')}
            style={{ backgroundColor: item.color }}
          />
          <span>{item.label}</span>
          {item.value && <span className="tabular font-semibold text-ink">{item.value}</span>}
        </li>
      ))}
    </ul>
  )
}
