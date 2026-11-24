import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { cn } from '../../utils/cn'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

interface SelectProps<T extends string> extends Omit<ComponentProps<'select'>, 'onChange' | 'value' | 'size'> {
  label: string
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean
  options: readonly SelectOption<T>[]
  value: T
  onChange: (value: T) => void
  icon?: LucideIcon
  size?: 'sm' | 'md'
  containerClassName?: string
}

/** Native <select> for full keyboard & mobile support, styled to match the UI. */
export function Select<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  icon: Icon,
  size = 'md',
  className,
  containerClassName,
  id,
  ...props
}: SelectProps<T>) {
  const autoId = useId()
  const selectId = id ?? autoId
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', containerClassName)}>
      <label htmlFor={selectId} className={cn('text-xs font-semibold text-ink-soft', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
            aria-hidden
          />
        )}
        <select
          id={selectId}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className={cn(
            'w-full appearance-none truncate rounded-xl border border-line bg-white pr-9 font-medium text-ink shadow-xs transition-colors hover:border-slate-300 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 focus:outline-none',
            size === 'sm' ? 'h-9 text-xs' : 'h-10 text-sm',
            Icon ? 'pl-9' : 'pl-3',
            className,
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </div>
  )
}
