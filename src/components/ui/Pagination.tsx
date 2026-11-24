import { ChevronLeft, ChevronRight } from 'lucide-react'
import { memo } from 'react'
import { cn } from '../../utils/cn'
import { formatNumber } from '../../utils/format'
import { getPageTokens } from '../../utils/pagination'

interface PaginationProps {
  page: number
  totalPages: number
  totalItems: number
  rangeStart: number
  rangeEnd: number
  onPageChange: (page: number) => void
  itemLabel?: string
  className?: string
}

export const Pagination = memo(function Pagination({
  page,
  totalPages,
  totalItems,
  rangeStart,
  rangeEnd,
  onPageChange,
  itemLabel = 'results',
  className,
}: PaginationProps) {
  const tokens = getPageTokens(page, totalPages)
  const buttonBase =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors'

  return (
    <div className={cn('flex flex-col items-center justify-between gap-3 sm:flex-row', className)}>
      <p className="text-sm text-muted" aria-live="polite">
        Showing{' '}
        <span className="font-semibold text-ink">
          {formatNumber(rangeStart)}–{formatNumber(rangeEnd)}
        </span>{' '}
        of <span className="font-semibold text-ink">{formatNumber(totalItems)}</span> {itemLabel}
      </p>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className={cn(buttonBase, 'border-line bg-white text-ink-soft hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40')}
          >
            <ChevronLeft size={15} aria-hidden />
          </button>

          {tokens.map((token) =>
            typeof token === 'number' ? (
              <button
                key={token}
                type="button"
                onClick={() => onPageChange(token)}
                aria-label={`Page ${token}`}
                aria-current={token === page ? 'page' : undefined}
                className={cn(
                  buttonBase,
                  'tabular',
                  token === page
                    ? 'border-primary-500 bg-primary-500 text-white shadow-sm shadow-primary-500/25'
                    : 'border-line bg-white text-ink hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                {token}
              </button>
            ) : (
              <span key={token} className="px-1 text-xs text-muted" aria-hidden>
                …
              </span>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className={cn(buttonBase, 'border-line bg-white text-ink-soft hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40')}
          >
            <ChevronRight size={15} aria-hidden />
          </button>
        </nav>
      )}
    </div>
  )
})
