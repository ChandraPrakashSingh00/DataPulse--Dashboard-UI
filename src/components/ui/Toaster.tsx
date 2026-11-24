import { CircleCheck, CircleExclamationPoint, Info, X } from 'lucide-react'
import { memo } from 'react'
import type { Toast, ToastVariant } from '../../types/common'
import { cn } from '../../utils/cn'

const VARIANT_STYLE: Record<ToastVariant, { icon: typeof Info; className: string }> = {
  success: { icon: CircleCheck, className: 'text-emerald-600 bg-emerald-50' },
  error: { icon: CircleExclamationPoint, className: 'text-red-600 bg-red-50' },
  info: { icon: Info, className: 'text-primary-600 bg-primary-50' },
}

interface ToasterProps {
  toasts: Toast[]
  onDismiss: (id: number) => void
}

export const Toaster = memo(function Toaster({ toasts, onDismiss }: ToasterProps) {
  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-0 sm:items-end"
    >
      {toasts.map((toast) => {
        const { icon: Icon, className } = VARIANT_STYLE[toast.variant]
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-pop"
          >
            <span className={cn('inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', className)}>
              <Icon size={17} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-semibold text-ink">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-sm break-words text-muted">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X size={15} aria-hidden />
            </button>
          </div>
        )
      })}
    </div>
  )
})
