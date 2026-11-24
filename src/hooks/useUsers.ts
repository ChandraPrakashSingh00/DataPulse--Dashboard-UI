import { useContext } from 'react'
import { UsersContext, type UsersContextValue } from '../context/contexts'

/** Shared users data (fetched once, reused by every page). */
export function useUsers(): UsersContextValue {
  const context = useContext(UsersContext)
  if (!context) throw new Error('useUsers must be used inside <UsersProvider>')
  return context
}
