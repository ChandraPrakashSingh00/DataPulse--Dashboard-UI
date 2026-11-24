import { useCallback, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import { useSettings } from '../hooks/useSettings'
import { useToast } from '../hooks/useToast'
import { isRequestCancelled, toApiError } from '../services/apiClient'
import { fetchUsers } from '../services/userService'
import type { AsyncStatus } from '../types/common'
import type { User } from '../types/user'
import { UsersContext } from './contexts'

const AUTO_REFRESH_MS = 5 * 60 * 1000

interface State {
  users: User[]
  apiTotal: number
  status: AsyncStatus
  error: string | null
  isRefreshing: boolean
  lastUpdated: number | null
}

type Action =
  | { type: 'request' }
  | { type: 'success'; users: User[]; total: number }
  | { type: 'failure'; error: string }
  | { type: 'cancelled' }

const initialState: State = {
  users: [],
  apiTotal: 0,
  status: 'idle',
  error: null,
  isRefreshing: false,
  lastUpdated: null,
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'request':
      // Keep showing existing data while refreshing in the background.
      return state.status === 'success'
        ? { ...state, isRefreshing: true }
        : { ...state, status: 'loading', error: null }
    case 'success':
      return {
        users: action.users,
        apiTotal: action.total,
        status: 'success',
        error: null,
        isRefreshing: false,
        lastUpdated: Date.now(),
      }
    case 'failure':
      // A failed refresh keeps the previous data; only a failed first load is an error state.
      return state.status === 'success'
        ? { ...state, isRefreshing: false }
        : { ...state, status: 'error', error: action.error, isRefreshing: false }
    case 'cancelled':
      return { ...state, isRefreshing: false }
  }
}

export function UsersProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { notify } = useToast()
  const { settings } = useSettings()
  const controllerRef = useRef<AbortController | null>(null)

  const load = useCallback(
    async ({ silent = false, announce = false }: { silent?: boolean; announce?: boolean } = {}) => {
      // Only one request in flight – a new refresh cancels the previous one.
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      dispatch({ type: 'request' })

      try {
        const result = await fetchUsers(controller.signal)
        if (controller.signal.aborted) return false
        dispatch({ type: 'success', users: result.users, total: result.total })
        if (announce && !silent) {
          notify({
            variant: 'success',
            title: 'Data refreshed',
            description: `${result.users.length} users loaded from the API.`,
          })
        }
        return true
      } catch (error) {
        if (controller.signal.aborted || isRequestCancelled(error)) {
          // Superseded by a newer request? Leave its loading flags alone.
          if (controllerRef.current === controller) dispatch({ type: 'cancelled' })
          return false
        }
        const { message } = toApiError(error)
        dispatch({ type: 'failure', error: message })
        if (!silent) notify({ variant: 'error', title: 'Could not load users', description: message })
        return false
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null
      }
    },
    [notify],
  )

  // Initial load; abort on unmount (also handles StrictMode's double effect).
  useEffect(() => {
    void load({ silent: true })
    return () => controllerRef.current?.abort()
  }, [load])

  // Optional background auto-refresh (Settings → Preferences).
  const autoRefresh = settings.preferences.autoRefresh
  useEffect(() => {
    if (!autoRefresh) return undefined
    const timer = window.setInterval(() => void load({ silent: true }), AUTO_REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [autoRefresh, load])

  const refresh = useCallback(
    (options: { silent?: boolean } = {}) => load({ silent: options.silent, announce: true }),
    [load],
  )

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh])

  return <UsersContext value={value}>{children}</UsersContext>
}
