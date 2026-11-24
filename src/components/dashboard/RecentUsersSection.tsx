import { ArrowRight, Building, CircleDot, Funnel, SearchX, Users } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useUserTable } from '../../hooks/useUserTable'
import { USER_STATUSES, type StatusFilter, type User } from '../../types/user'
import { Button } from '../ui/Button'
import { Card, CardHeader } from '../ui/Card'
import { Pagination } from '../ui/Pagination'
import { SearchInput } from '../ui/SearchInput'
import { Select, type SelectOption } from '../ui/Select'
import { EmptyState } from '../ui/StateViews'
import { UserDetailsModal } from '../users/UserDetailsModal'
import { UsersTable } from '../users/UsersTable'

const PAGE_SIZE = 5

const STATUS_OPTIONS: SelectOption<StatusFilter>[] = [
  { value: 'all', label: 'All Status' },
  ...USER_STATUSES.map((status) => ({ value: status, label: status })),
]

/**
 * "Recent Users" table + its "Quick Filters" panel. Both share one table
 * controller, so filters update the table instantly.
 */
export function RecentUsersSection({ users, aside }: { users: readonly User[]; aside?: ReactNode }) {
  const table = useUserTable(users, { pageSize: PAGE_SIZE })
  const [selected, setSelected] = useState<User | null>(null)
  const onView = useCallback((user: User) => setSelected(user), [])
  const closeDetails = useCallback(() => setSelected(null), [])

  const departmentOptions = useMemo<SelectOption[]>(
    () => [{ value: 'all', label: 'All Departments' }, ...table.departments.map((d) => ({ value: d, label: d }))],
    [table.departments],
  )

  return (
    <>
      <Card className="flex flex-col lg:col-span-12 xl:col-span-8 2xl:col-span-9">
        <CardHeader
          icon={Users}
          title="Recent Users"
          subtitle="Newest sign-ups from the live users API"
          actions={
            <Link
              to="/users"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50"
            >
              View all
              <ArrowRight size={15} aria-hidden />
            </Link>
          }
        />
        <div className="mt-4 flex-1">
          {table.pageItems.length > 0 ? (
            <UsersTable
              users={table.pageItems}
              sort={table.sort}
              onSort={table.toggleSort}
              onView={onView}
              variant="compact"
              caption="Recent users"
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title="No users match these filters"
              description="Try a different search term or clear the quick filters."
              action={
                <Button variant="secondary" onClick={table.resetFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
        <div className="border-t border-line px-5 py-3.5 sm:px-6">
          <Pagination
            page={table.page}
            totalPages={table.totalPages}
            totalItems={table.filtered.length}
            rangeStart={table.rangeStart}
            rangeEnd={table.rangeEnd}
            onPageChange={table.setPage}
          />
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-2 lg:col-span-12 xl:col-span-4 xl:grid-cols-1 xl:content-start 2xl:col-span-3">
        <Card>
          <CardHeader
            icon={Funnel}
            title="Quick Filters"
            actions={
              <button
                type="button"
                onClick={table.resetFilters}
                disabled={!table.hasActiveFilters}
                className="rounded-md px-1.5 py-0.5 text-xs font-semibold text-primary-600 transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent"
              >
                Clear All
              </button>
            }
          />
          <div className="space-y-3 px-5 pt-4 pb-5 sm:px-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-1">
              <Select
                label="Department"
                icon={Building}
                size="sm"
                options={departmentOptions}
                value={table.filters.department}
                onChange={table.setDepartment}
              />
              <Select
                label="Status"
                icon={CircleDot}
                size="sm"
                options={STATUS_OPTIONS}
                value={table.filters.status}
                onChange={table.setStatus}
              />
            </div>
            <SearchInput
              label="Search recent users by name or email"
              placeholder="Search by name or email…"
              size="sm"
              value={table.filters.search}
              onChange={table.setSearch}
              pending={table.isSearchPending}
            />
            <p className="text-xs text-muted" aria-live="polite">
              {table.filtered.length} of {users.length} users match
            </p>
          </div>
        </Card>
        {aside}
      </div>

      <UserDetailsModal user={selected} onClose={closeDetails} />
    </>
  )
}
