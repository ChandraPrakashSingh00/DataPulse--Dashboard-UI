import { LoaderCircle, Search, X } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { cn } from '../../utils/cn'

interface SearchInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'value' | 'size'> {
  label: string
  value: string
  onChange: (value: string) => void
  pending?: boolean
  size?: 'sm' | 'md'
  containerClassName?: string
}

export function SearchInput({
  label,
  value,
  onChange,
  pending = false,
  size = 'md',
  className,
  containerClassName,
  placeholder,
  id,
  ...props
}: SearchInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className={cn('relative min-w-0', containerClassName)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Search
        size={16}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? label}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          'w-full rounded-xl border border-line bg-white pr-9 pl-9 text-ink shadow-xs transition-colors placeholder:text-muted hover:border-slate-300 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 focus:outline-none [&::-webkit-search-cancel-button]:hidden',
          size === 'sm' ? 'h-9 text-xs' : 'h-10 text-sm',
          className,
        )}
        {...props}
      />
      <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
        {pending ? (
          <LoaderCircle size={15} className="mr-1 animate-spin text-muted" aria-label="Searching" />
        ) : (
          value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-md p-1 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              aria-label="Clear search"
            >
              <X size={14} aria-hidden />
            </button>
          )
        )}
      </div>
    </div>
  )
}
