import { Bell, BellOff, CheckCheck, FileText, IndianRupee, Settings, UserPlus, type LucideIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { INITIAL_NOTIFICATIONS } from '../../data/notifications'
import { useClickOutside } from '../../hooks/useClickOutside'
import type { AppNotification } from '../../types/common'
import { cn } from '../../utils/cn'
import { formatRelativeMinutes } from '../../utils/format'

const KIND_ICON: Record<AppNotification['kind'], { icon: LucideIcon; className: string }> = {
  user: { icon: UserPlus, className: 'bg-primary-50 text-primary-600' },
  report: { icon: FileText, className: 'bg-violet-50 text-violet-600' },
  revenue: { icon: IndianRupee, className: 'bg-emerald-50 text-emerald-600' },
  system: { icon: Settings, className: 'bg-slate-100 text-slate-600' },
}

export function NotificationsMenu() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<AppNotification[]>(() => [...INITIAL_NOTIFICATIONS])
  const containerRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const unread = items.filter((item) => !item.read).length

  useClickOutside([containerRef], () => setOpen(false), open)

  const markRead = (id: string) => setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
  const markAllRead = () => setItems((list) => list.map((n) => ({ ...n, read: true })))
  const clearAll = () => setItems([])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink-soft shadow-card ring-1 ring-line transition-all hover:text-ink hover:shadow-card-hover"
      >
        <Bell size={20} aria-hidden />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white ring-2 ring-canvas">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-3 top-[72px] z-40 animate-slide-up overflow-hidden rounded-2xl border border-line bg-white shadow-pop sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <p className="text-sm font-bold text-ink">Notifications</p>
              <p className="text-xs text-muted">{unread > 0 ? `${unread} unread` : 'You’re all caught up'}</p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unread === 0}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-primary-600 transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent"
            >
              <CheckCheck size={14} aria-hidden />
              Mark all read
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <BellOff size={22} className="text-muted" aria-hidden />
              <p className="mt-2 text-sm font-semibold text-ink">No notifications</p>
              <p className="text-xs text-muted">New activity will show up here.</p>
            </div>
          ) : (
            <ul className="scrollbar-thin max-h-96 divide-y divide-line-soft overflow-y-auto">
              {items.map((item) => {
                const { icon: Icon, className } = KIND_ICON[item.kind]
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => markRead(item.id)}
                      className={cn(
                        'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50',
                        !item.read && 'bg-primary-50/40',
                      )}
                    >
                      <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', className)}>
                        <Icon size={17} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-ink">{item.title}</span>
                          {!item.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary-500">
                              <span className="sr-only">Unread</span>
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{item.description}</span>
                        <span className="mt-1 block text-[11px] text-muted">{formatRelativeMinutes(item.minutesAgo)}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {items.length > 0 && (
            <div className="border-t border-line px-4 py-2.5 text-right">
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-muted transition-colors hover:text-ink"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
