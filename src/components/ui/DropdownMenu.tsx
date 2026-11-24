import type { LucideIcon } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { useClickOutside } from '../../hooks/useClickOutside'
import { cn } from '../../utils/cn'

export interface DropdownTriggerProps {
  ref: RefObject<HTMLButtonElement | null>
  onClick: () => void
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string | undefined
}

interface DropdownMenuProps {
  trigger: (props: DropdownTriggerProps, open: boolean) => ReactNode
  /** Menu content – `MenuItem`s close the menu automatically when selected. */
  children: ReactNode
  align?: 'start' | 'end'
  width?: number
  label: string
}

/** Lets menu items close their menu (and restore focus) without prop drilling. */
const MenuCloseContext = createContext<() => void>(() => {})

const GAP = 6

/**
 * Menu rendered in a portal with fixed positioning, so it is never clipped by
 * scrolling table containers. Flips above the trigger when there's no room.
 */
export function DropdownMenu({ trigger, children, align = 'end', width = 208, label }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const close = useCallback(() => {
    setOpen(false)
    setPosition(null)
  }, [])

  // Return focus to the trigger after a keyboard/menu-item close (done in an effect, not during render).
  const returnFocusRef = useRef(false)
  const closeAndFocus = useCallback(() => {
    returnFocusRef.current = true
    close()
  }, [close])

  useEffect(() => {
    if (open || !returnFocusRef.current) return
    returnFocusRef.current = false
    triggerRef.current?.focus({ preventScroll: true })
  }, [open])

  useClickOutside([triggerRef, menuRef], close, open)

  // Measure after render, then position (and flip if needed). The menu follows its
  // trigger on scroll/resize rather than closing, so a trailing scroll event (e.g.
  // momentum scrolling right before a click) can't dismiss a menu that just opened.
  useLayoutEffect(() => {
    if (!open) return undefined
    const place = () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect()
      const menuHeight = menuRef.current?.offsetHeight ?? 0
      if (!triggerRect) return
      const fitsBelow = triggerRect.bottom + GAP + menuHeight <= window.innerHeight - 8
      const top = fitsBelow ? triggerRect.bottom + GAP : Math.max(8, triggerRect.top - GAP - menuHeight)
      const rawLeft = align === 'end' ? triggerRect.right - width : triggerRect.left
      const left = Math.min(Math.max(8, rawLeft), window.innerWidth - width - 8)
      setPosition((prev) => (prev && prev.top === top && prev.left === left ? prev : { top, left }))
    }
    place()

    let frame = 0
    const schedulePlace = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(place)
    }
    window.addEventListener('resize', schedulePlace)
    window.addEventListener('scroll', schedulePlace, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedulePlace)
      window.removeEventListener('scroll', schedulePlace, true)
    }
  }, [open, align, width])

  // Move focus into the menu once it is positioned (hidden elements can't take focus).
  const isPlaced = position !== null
  useEffect(() => {
    if (open && isPlaced) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true })
    }
  }, [open, isPlaced])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [])]
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    } else if (event.key === 'Tab') {
      close()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeAndFocus()
    }
  }

  return (
    <>
      {trigger(
        {
          ref: triggerRef,
          onClick: () => (open ? close() : setOpen(true)),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? menuId : undefined,
        },
        open,
      )}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={label}
            onKeyDown={onMenuKeyDown}
            style={{
              top: position?.top ?? -9999,
              left: position?.left ?? -9999,
              width,
              visibility: position ? 'visible' : 'hidden',
            }}
            className="fixed z-50 animate-slide-up rounded-xl border border-line bg-white p-1.5 shadow-pop"
          >
            <MenuCloseContext value={closeAndFocus}>{children}</MenuCloseContext>
          </div>,
          document.body,
        )}
    </>
  )
}

interface MenuItemProps {
  icon?: LucideIcon
  children: ReactNode
  onSelect: () => void
  tone?: 'default' | 'danger'
  hint?: ReactNode
}

/** Selecting an item closes its menu first, then runs `onSelect`. */
export function MenuItem({ icon: Icon, children, onSelect, tone = 'default', hint }: MenuItemProps) {
  const closeMenu = useContext(MenuCloseContext)
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={() => {
        closeMenu()
        onSelect()
      }}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors focus:outline-none',
        tone === 'danger'
          ? 'text-red-600 hover:bg-red-50 focus:bg-red-50'
          : 'text-ink hover:bg-slate-100 focus:bg-slate-100',
      )}
    >
      {Icon && <Icon size={16} className={tone === 'danger' ? 'text-red-500' : 'text-muted'} aria-hidden />}
      <span className="flex-1 truncate">{children}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </button>
  )
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{children}</div>
}

export function MenuDivider() {
  return <div className="my-1.5 h-px bg-line" role="separator" />
}
