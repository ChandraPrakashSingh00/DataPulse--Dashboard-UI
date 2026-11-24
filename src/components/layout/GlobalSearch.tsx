import { CornerDownLeft, FileText, Search, X, type LucideIcon } from 'lucide-react'
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { NAV_ITEMS } from '../../constants/navigation'
import { useClickOutside } from '../../hooks/useClickOutside'
import { useUsers } from '../../hooks/useUsers'
import { REPORTS } from '../../services/reportService'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'

interface SearchResult {
  id: string
  group: 'Pages' | 'Users' | 'Reports'
  title: string
  subtitle: string
  to: string
  icon?: LucideIcon
  avatar?: { name: string; src: string }
}

const MAX_USERS = 5
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent)

/** Command-palette style search across pages, live users and reports (Ctrl/⌘ + K). */
export function GlobalSearch() {
  const navigate = useNavigate()
  const { users } = useUsers()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const deferredQuery = useDeferredValue(query)
  const term = deferredQuery.trim().toLowerCase()

  const results = useMemo<SearchResult[]>(() => {
    const pages: SearchResult[] = NAV_ITEMS.filter(
      (item) => !term || item.label.toLowerCase().includes(term) || item.description.toLowerCase().includes(term),
    ).map((item) => ({
      id: `page-${item.path}`,
      group: 'Pages',
      title: item.label,
      subtitle: item.description,
      to: item.path,
      icon: item.icon,
    }))

    if (!term) return pages

    const matchedUsers: SearchResult[] = users
      .filter((user) => user.fullName.toLowerCase().includes(term) || user.email.toLowerCase().includes(term))
      .slice(0, MAX_USERS)
      .map((user) => ({
        id: `user-${user.id}`,
        group: 'Users',
        title: user.fullName,
        subtitle: `${user.email} · ${user.department}`,
        to: `/users?q=${encodeURIComponent(user.email)}`,
        avatar: { name: user.fullName, src: user.image },
      }))

    const reports: SearchResult[] = REPORTS.filter((report) => report.name.toLowerCase().includes(term)).map(
      (report) => ({
        id: `report-${report.id}`,
        group: 'Reports',
        title: report.name,
        subtitle: report.description,
        to: '/reports',
        icon: FileText,
      }),
    )

    return [...pages, ...matchedUsers, ...reports]
  }, [term, users])

  const close = () => {
    setOpen(false)
    setActiveIndex(0)
  }

  useClickOutside([containerRef], close, open)

  // Ctrl/⌘ + K (or "/") focuses search from anywhere.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if ((event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const go = (to: string) => {
    navigate(to)
    setQuery('')
    close()
    inputRef.current?.blur()
  }

  const submitSearch = () => {
    const value = query.trim()
    go(value ? `/users?q=${encodeURIComponent(value)}` : '/users')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'Enter')) setOpen(true)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const selected = open ? results[activeIndex] : undefined
      if (selected) go(selected.to)
      else submitSearch()
    } else if (event.key === 'Escape') {
      close()
      inputRef.current?.blur()
    }
  }

  const activeId = open && results[activeIndex] ? `${listId}-${results[activeIndex].id}` : undefined

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <Search
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search users, reports, or pages"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search users, reports, or anything…"
        autoComplete="off"
        spellCheck={false}
        className="h-11 w-full rounded-xl border border-transparent bg-slate-200/50 pr-4 pl-11 text-sm text-ink transition-all placeholder:text-muted hover:bg-slate-200/70 focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:outline-none sm:pr-20"
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery('')
            inputRef.current?.focus()
          }}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-slate-100 hover:text-ink"
          aria-label="Clear search"
        >
          <X size={15} aria-hidden />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-line bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-muted sm:block">
          {isMac ? '⌘' : 'Ctrl'} + K
        </kbd>
      )}

      {open && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 animate-slide-up overflow-hidden rounded-2xl border border-line bg-white shadow-pop">
          <ul id={listId} role="listbox" aria-label="Search results" className="scrollbar-thin max-h-[60vh] overflow-y-auto p-2">
            {results.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-muted">No matches for “{query.trim()}”</li>
            )}
            {results.map((result, index) => {
              const showGroup = index === 0 || results[index - 1]?.group !== result.group
              const Icon = result.icon
              return (
                <li key={result.id} role="presentation">
                  {showGroup && (
                    <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
                      {result.group}
                    </p>
                  )}
                  <div
                    id={`${listId}-${result.id}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => go(result.to)}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                      index === activeIndex ? 'bg-primary-50' : 'hover:bg-slate-50',
                    )}
                  >
                    {result.avatar ? (
                      <Avatar name={result.avatar.name} src={result.avatar.src} size="sm" />
                    ) : (
                      Icon && (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-ink-soft">
                          <Icon size={16} aria-hidden />
                        </span>
                      )
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{result.title}</span>
                      <span className="block truncate text-xs text-muted">{result.subtitle}</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
          {query.trim() && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={submitSearch}
              className="flex w-full items-center gap-2 border-t border-line bg-slate-50/70 px-5 py-3 text-left text-xs font-medium text-ink-soft transition-colors hover:bg-slate-100"
            >
              <CornerDownLeft size={14} aria-hidden />
              Search all users for “<span className="font-semibold text-ink">{query.trim()}</span>”
            </button>
          )}
        </div>
      )}
    </div>
  )
}
