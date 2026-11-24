import { useCallback, useMemo, useReducer } from 'react'
import type { ApiUserRole, StatusFilter, User, UserFilters, UserSort, UserSortKey } from '../types/user'
import { useDebounce } from './useDebounce'

interface TableState extends UserFilters {
  sort: UserSort
  page: number
}

type TableAction =
  | { type: 'search'; value: string }
  | { type: 'department'; value: string }
  | { type: 'status'; value: StatusFilter }
  | { type: 'role'; value: ApiUserRole | 'all' }
  | { type: 'toggleSort'; key: UserSortKey }
  | { type: 'setSort'; sort: UserSort }
  | { type: 'page'; value: number }
  | { type: 'reset' }

const DEFAULT_SORT: UserSort = { key: 'joinedAt', direction: 'desc' }

function createInitialState(overrides: Partial<TableState> = {}): TableState {
  return {
    search: '',
    department: 'all',
    status: 'all',
    role: 'all',
    sort: DEFAULT_SORT,
    page: 1,
    ...overrides,
  }
}

function reducer(state: TableState, action: TableAction): TableState {
  switch (action.type) {
    // Any filter change sends the user back to page 1.
    case 'search':
      return { ...state, search: action.value, page: 1 }
    case 'department':
      return { ...state, department: action.value, page: 1 }
    case 'status':
      return { ...state, status: action.value, page: 1 }
    case 'role':
      return { ...state, role: action.value, page: 1 }
    case 'toggleSort': {
      const sameKey = state.sort.key === action.key
      const direction = sameKey
        ? state.sort.direction === 'asc'
          ? 'desc'
          : 'asc'
        : action.key === 'joinedAt'
          ? 'desc'
          : 'asc'
      return { ...state, sort: { key: action.key, direction }, page: 1 }
    }
    case 'setSort':
      return { ...state, sort: action.sort, page: 1 }
    case 'page':
      return { ...state, page: Math.max(1, action.value) }
    case 'reset':
      return { ...createInitialState(), sort: state.sort }
  }
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })
const STATUS_RANK = { Active: 0, Pending: 1, Inactive: 2 } as const

function compareUsers(a: User, b: User, key: UserSortKey): number {
  switch (key) {
    case 'joinedAt':
      return a.joinedAt.localeCompare(b.joinedAt) // ISO strings sort chronologically
    case 'status':
      return STATUS_RANK[a.status] - STATUS_RANK[b.status]
    default:
      return collator.compare(a[key], b[key])
  }
}

export interface UseUserTableOptions {
  pageSize?: number
  initial?: Partial<TableState>
}

/**
 * Search, filter, sort and paginate a list of users.
 * Each derivation step is memoised separately, so paging doesn't re-filter
 * and typing (debounced) doesn't re-sort the full list on every keystroke.
 */
export function useUserTable(users: readonly User[], { pageSize = 10, initial }: UseUserTableOptions = {}) {
  const [state, dispatch] = useReducer(reducer, initial, createInitialState)
  const debouncedSearch = useDebounce(state.search.trim().toLowerCase(), 250)

  const filtered = useMemo(() => {
    return users.filter((user) => {
      if (state.department !== 'all' && user.department !== state.department) return false
      if (state.status !== 'all' && user.status !== state.status) return false
      if (state.role !== 'all' && user.role !== state.role) return false
      if (debouncedSearch) {
        const haystack = `${user.fullName} ${user.email}`.toLowerCase()
        if (!haystack.includes(debouncedSearch)) return false
      }
      return true
    })
  }, [users, state.department, state.status, state.role, debouncedSearch])

  const sorted = useMemo(() => {
    const { key, direction } = state.sort
    const factor = direction === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => compareUsers(a, b, key) * factor || a.id - b.id)
  }, [filtered, state.sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  // Clamp instead of storing: a refresh/filter can shrink the list under the current page.
  const page = Math.min(state.page, totalPages)

  const pageItems = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize],
  )

  const departments = useMemo(
    () => [...new Set(users.map((user) => user.department))].sort(collator.compare),
    [users],
  )

  const setSearch = useCallback((value: string) => dispatch({ type: 'search', value }), [])
  const setDepartment = useCallback((value: string) => dispatch({ type: 'department', value }), [])
  const setStatus = useCallback((value: StatusFilter) => dispatch({ type: 'status', value }), [])
  const setRole = useCallback((value: ApiUserRole | 'all') => dispatch({ type: 'role', value }), [])
  const toggleSort = useCallback((key: UserSortKey) => dispatch({ type: 'toggleSort', key }), [])
  const setSort = useCallback((sort: UserSort) => dispatch({ type: 'setSort', sort }), [])
  const setPage = useCallback((value: number) => dispatch({ type: 'page', value }), [])
  const resetFilters = useCallback(() => dispatch({ type: 'reset' }), [])

  const hasActiveFilters =
    state.search.trim() !== '' || state.department !== 'all' || state.status !== 'all' || state.role !== 'all'

  // Stable object identity so memoised consumers (filter bars) skip re-renders.
  const filters = useMemo<UserFilters>(
    () => ({ search: state.search, department: state.department, status: state.status, role: state.role }),
    [state.search, state.department, state.status, state.role],
  )

  return {
    // state
    filters,
    sort: state.sort,
    page,
    pageSize,
    totalPages,
    hasActiveFilters,
    isSearchPending: state.search.trim().toLowerCase() !== debouncedSearch,
    // derived data
    filtered: sorted,
    pageItems,
    departments,
    rangeStart: sorted.length === 0 ? 0 : (page - 1) * pageSize + 1,
    rangeEnd: Math.min(page * pageSize, sorted.length),
    // actions
    setSearch,
    setDepartment,
    setStatus,
    setRole,
    toggleSort,
    setSort,
    setPage,
    resetFilters,
  }
}

export type UserTableController = ReturnType<typeof useUserTable>
