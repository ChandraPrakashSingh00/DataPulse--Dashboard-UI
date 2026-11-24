import { CircleCheck, CircleX, Clock, Download, SearchX, Users, UsersRound, type LucideIcon } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { UserDetailsModal } from '../components/users/UserDetailsModal'
import { UserFiltersBar } from '../components/users/UserFiltersBar'
import { UsersTable } from '../components/users/UsersTable'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { LastUpdated, RefreshButton } from '../components/ui/DataStatus'
import { PageHeader } from '../components/ui/PageHeader'
import { Pagination } from '../components/ui/Pagination'
import { Skeleton, TableSkeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorState } from '../components/ui/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useCsvExport } from '../hooks/useExport'
import { useUsers } from '../hooks/useUsers'
import { useUserTable } from '../hooks/useUserTable'
import type { StatusFilter, User } from '../types/user'
import { cn } from '../utils/cn'
import { formatNumber } from '../utils/format'

const PAGE_SIZE = 10

interface StatusChip {
  value: StatusFilter
  label: string
  icon: LucideIcon
  className: string
}

const STATUS_CHIPS: readonly StatusChip[] = [
  { value: 'all', label: 'All users', icon: UsersRound, className: 'bg-primary-50 text-primary-600' },
  { value: 'Active', label: 'Active', icon: CircleCheck, className: 'bg-emerald-50 text-emerald-600' },
  { value: 'Pending', label: 'Pending', icon: Clock, className: 'bg-amber-50 text-amber-600' },
  { value: 'Inactive', label: 'Inactive', icon: CircleX, className: 'bg-red-50 text-red-600' },
]

export default function UsersPage() {
  useDocumentTitle('Users')
  const { users, status, error, refresh, isRefreshing } = useUsers()
  const { exportUserList } = useCsvExport()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const urlQuery = searchParams.get('q') ?? ''

  const table = useUserTable(users, { pageSize: PAGE_SIZE, initial: { search: urlQuery } })
  const { setSearch } = table

  // Global search navigates here with ?q=… – apply it whenever a new navigation arrives.
  const [syncedKey, setSyncedKey] = useState(location.key)
  if (location.key !== syncedKey) {
    setSyncedKey(location.key)
    setSearch(urlQuery)
  }

  const [selected, setSelected] = useState<User | null>(null)
  const onView = useCallback((user: User) => setSelected(user), [])
  const closeDetails = useCallback(() => setSelected(null), [])

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = { all: users.length, Active: 0, Inactive: 0, Pending: 0 }
    for (const user of users) result[user.status] += 1
    return result
  }, [users])

  const ready = status === 'success'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users Management"
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            Search, filter and export users from the DummyJSON API.
            <LastUpdated />
          </span>
        }
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={Download}
              disabled={!ready}
              onClick={() => exportUserList(table.hasActiveFilters ? 'Users (filtered)' : 'Users', table.filtered)}
            >
              Export CSV
              {ready && <span className="tabular text-xs font-medium text-muted">({table.filtered.length})</span>}
            </Button>
            <RefreshButton />
          </>
        }
      />

      {/* Status summary – doubles as a quick status filter. */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {STATUS_CHIPS.map(({ value, label, icon: Icon, className }) => {
          const active = table.filters.status === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              disabled={!ready}
              onClick={() => table.setStatus(value)}
              className={cn(
                'flex items-center gap-3 rounded-2xl border bg-white p-4 text-left shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover disabled:pointer-events-none',
                active ? 'border-primary-300 ring-4 ring-primary-500/10' : 'border-line/80',
              )}
            >
              <span className={cn('inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', className)}>
                <Icon size={20} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-muted">{label}</span>
                {ready ? (
                  <span className="block text-xl font-extrabold tracking-tight text-ink">{formatNumber(counts[value])}</span>
                ) : (
                  <Skeleton className="mt-1 h-6 w-10" />
                )}
              </span>
            </button>
          )
        })}
      </div>

      <Card>
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <UserFiltersBar
            filters={table.filters}
            sort={table.sort}
            departments={table.departments}
            hasActiveFilters={table.hasActiveFilters}
            isSearchPending={table.isSearchPending}
            setSearch={table.setSearch}
            setDepartment={table.setDepartment}
            setStatus={table.setStatus}
            setRole={table.setRole}
            setSort={table.setSort}
            resetFilters={table.resetFilters}
          />
        </div>

        {(status === 'loading' || status === 'idle') && <TableSkeleton rows={10} columns={7} />}

        {status === 'error' && (
          <ErrorState
            title="We couldn’t load users"
            message={error ?? 'Unknown error'}
            onRetry={() => void refresh()}
            retrying={isRefreshing}
          />
        )}

        {ready && users.length === 0 && (
          <EmptyState icon={Users} title="No users yet" description="The API returned an empty list. Try refreshing." />
        )}

        {ready && users.length > 0 && table.filtered.length === 0 && (
          <EmptyState
            icon={SearchX}
            title="No users found"
            description="No users match your search and filters. Try adjusting them."
            action={
              <Button variant="secondary" onClick={table.resetFilters}>
                Clear all filters
              </Button>
            }
          />
        )}

        {ready && table.pageItems.length > 0 && (
          <>
            <div className={cn('transition-opacity', isRefreshing && 'opacity-60')}>
              <UsersTable
                users={table.pageItems}
                sort={table.sort}
                onSort={table.toggleSort}
                onView={onView}
                caption={`Users, page ${table.page} of ${table.totalPages}`}
              />
            </div>
            <div className="border-t border-line px-5 py-3.5 sm:px-6">
              <Pagination
                page={table.page}
                totalPages={table.totalPages}
                totalItems={table.filtered.length}
                rangeStart={table.rangeStart}
                rangeEnd={table.rangeEnd}
                onPageChange={table.setPage}
                itemLabel="users"
              />
            </div>
          </>
        )}
      </Card>

      <UserDetailsModal user={selected} onClose={closeDetails} />
    </div>
  )
}
