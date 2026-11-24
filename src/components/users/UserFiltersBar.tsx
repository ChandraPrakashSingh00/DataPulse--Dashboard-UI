import { ArrowUpDown, Building, CircleDot, RotateCcw, Shield } from 'lucide-react'
import { memo, useMemo } from 'react'
import type { UserTableController } from '../../hooks/useUserTable'
import { USER_STATUSES, type ApiUserRole, type StatusFilter, type UserSort } from '../../types/user'
import { IconButton } from '../ui/Button'
import { SearchInput } from '../ui/SearchInput'
import { Select, type SelectOption } from '../ui/Select'

const STATUS_OPTIONS: SelectOption<StatusFilter>[] = [
  { value: 'all', label: 'All statuses' },
  ...USER_STATUSES.map((status) => ({ value: status, label: status })),
]

const ROLE_OPTIONS: SelectOption<ApiUserRole | 'all'>[] = [
  { value: 'all', label: 'All roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'moderator', label: 'Moderator' },
  { value: 'user', label: 'User' },
]

/** Encodes sort state as one select value, e.g. "fullName:asc". */
const SORT_OPTIONS: SelectOption[] = [
  { value: 'joinedAt:desc', label: 'Newest first' },
  { value: 'joinedAt:asc', label: 'Oldest first' },
  { value: 'fullName:asc', label: 'Name (A–Z)' },
  { value: 'fullName:desc', label: 'Name (Z–A)' },
  { value: 'email:asc', label: 'Email (A–Z)' },
  { value: 'email:desc', label: 'Email (Z–A)' },
  { value: 'department:asc', label: 'Department (A–Z)' },
  { value: 'department:desc', label: 'Department (Z–A)' },
  { value: 'role:asc', label: 'Role (A–Z)' },
  { value: 'role:desc', label: 'Role (Z–A)' },
  { value: 'status:asc', label: 'Status (Active first)' },
  { value: 'status:desc', label: 'Status (Inactive first)' },
]

type FiltersBarProps = Pick<
  UserTableController,
  | 'filters'
  | 'sort'
  | 'departments'
  | 'hasActiveFilters'
  | 'isSearchPending'
  | 'setSearch'
  | 'setDepartment'
  | 'setStatus'
  | 'setRole'
  | 'setSort'
  | 'resetFilters'
>

export const UserFiltersBar = memo(function UserFiltersBar({
  filters,
  sort,
  departments,
  hasActiveFilters,
  isSearchPending,
  setSearch,
  setDepartment,
  setStatus,
  setRole,
  setSort,
  resetFilters,
}: FiltersBarProps) {
  const departmentOptions = useMemo<SelectOption[]>(
    () => [{ value: 'all', label: 'All departments' }, ...departments.map((d) => ({ value: d, label: d }))],
    [departments],
  )

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-12 xl:items-end">
      <div className="sm:col-span-2 lg:col-span-3 xl:col-span-3">
        <label className="mb-1.5 block text-xs font-semibold text-ink-soft" htmlFor="users-search">
          Search
        </label>
        <SearchInput
          id="users-search"
          label="Search by name or email"
          placeholder="Search by name or email…"
          value={filters.search}
          onChange={setSearch}
          pending={isSearchPending}
        />
      </div>
      <Select
        containerClassName="xl:col-span-3"
        label="Department"
        icon={Building}
        options={departmentOptions}
        value={filters.department}
        onChange={setDepartment}
      />
      <Select
        containerClassName="xl:col-span-2"
        label="Status"
        icon={CircleDot}
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={setStatus}
      />
      <Select
        containerClassName="xl:col-span-2"
        label="Role"
        icon={Shield}
        options={ROLE_OPTIONS}
        value={filters.role}
        onChange={setRole}
      />
      <div className="flex items-end gap-2 xl:col-span-2">
        <Select
          containerClassName="flex-1"
          label="Sort by"
          icon={ArrowUpDown}
          options={SORT_OPTIONS}
          value={`${sort.key}:${sort.direction}`}
          onChange={(value) => {
            const [key, direction] = value.split(':') as [UserSort['key'], UserSort['direction']]
            setSort({ key, direction })
          }}
        />
        {hasActiveFilters && (
          <IconButton icon={RotateCcw} label="Reset filters" variant="secondary" onClick={resetFilters} />
        )}
      </div>
    </div>
  )
})
