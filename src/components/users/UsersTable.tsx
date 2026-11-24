import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { memo } from 'react'
import type { User, UserSort, UserSortKey } from '../../types/user'
import { capitalize, formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'
import { StatusBadge } from '../ui/Badge'
import { UserActionsMenu } from './UserActionsMenu'

type Variant = 'full' | 'compact'

interface Column {
  key: UserSortKey
  label: string
  className?: string
  variants: readonly Variant[]
}

/** In the compact (dashboard) table, email gets its own column only on very wide screens. */
const COMPACT_EMAIL_COLUMN = 'hidden 2xl:table-cell'

const COLUMNS: readonly Column[] = [
  { key: 'fullName', label: 'Name', className: 'min-w-[200px]', variants: ['full', 'compact'] },
  { key: 'email', label: 'Email', className: 'min-w-[220px]', variants: ['full', 'compact'] },
  { key: 'department', label: 'Department', className: 'min-w-[140px]', variants: ['full', 'compact'] },
  { key: 'role', label: 'Role', variants: ['full'] },
  { key: 'status', label: 'Status', variants: ['full', 'compact'] },
  { key: 'joinedAt', label: 'Joined On', className: 'min-w-[120px]', variants: ['full', 'compact'] },
]

interface UsersTableProps {
  users: readonly User[]
  sort: UserSort
  onSort: (key: UserSortKey) => void
  onView: (user: User) => void
  variant?: Variant
  caption: string
}

function SortIcon({ active, direction }: { active: boolean; direction: UserSort['direction'] }) {
  if (!active) return <ArrowUpDown size={13} className="text-slate-300 group-hover:text-muted" aria-hidden />
  return direction === 'asc' ? (
    <ArrowUp size={13} className="text-primary-500" aria-hidden />
  ) : (
    <ArrowDown size={13} className="text-primary-500" aria-hidden />
  )
}

const UserRow = memo(function UserRow({
  user,
  variant,
  onView,
}: {
  user: User
  variant: Variant
  onView: (user: User) => void
}) {
  return (
    <tr className="group/row transition-colors hover:bg-slate-50/80">
      <td className="py-3 pr-4 pl-5 sm:pl-6">
        <button
          type="button"
          onClick={() => onView(user)}
          className="flex items-center gap-3 rounded-lg text-left"
          title="View details"
        >
          <Avatar name={user.fullName} src={user.image} size="sm" />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink transition-colors group-hover/row:text-primary-600">
              {user.fullName}
            </span>
            {variant === 'full' ? (
              <span className="block truncate text-xs text-muted">@{user.username}</span>
            ) : (
              <span className="block max-w-[240px] truncate text-xs text-muted 2xl:hidden">{user.email}</span>
            )}
          </span>
        </button>
      </td>
      <td className={cn('px-4 py-3 text-ink-soft', variant === 'compact' && COMPACT_EMAIL_COLUMN)}>
        <span className="block max-w-[260px] truncate" title={user.email}>
          {user.email}
        </span>
      </td>
      <td className="px-4 py-3 text-ink-soft">{user.department}</td>
      {variant === 'full' && <td className="px-4 py-3 text-ink-soft">{capitalize(user.role)}</td>}
      <td className="px-4 py-3">
        <StatusBadge status={user.status} />
      </td>
      <td className="tabular px-4 py-3 whitespace-nowrap text-ink-soft">{formatDate(user.joinedAt)}</td>
      <td className="py-3 pr-5 pl-4 text-right sm:pr-6">
        <UserActionsMenu user={user} onView={onView} />
      </td>
    </tr>
  )
})

export const UsersTable = memo(function UsersTable({
  users,
  sort,
  onSort,
  onView,
  variant = 'full',
  caption,
}: UsersTableProps) {
  const columns = COLUMNS.filter((column) => column.variants.includes(variant))

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className={cn('w-full text-left text-sm', variant === 'compact' ? 'min-w-[600px]' : 'min-w-[920px]')}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-y border-line bg-slate-50/80">
            {columns.map((column, index) => {
              const active = sort.key === column.key
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={cn(
                    'py-2.5 text-xs font-semibold whitespace-nowrap text-ink-soft',
                    index === 0 ? 'pr-4 pl-5 sm:pl-6' : 'px-4',
                    column.className,
                    variant === 'compact' && column.key === 'email' && COMPACT_EMAIL_COLUMN,
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSort(column.key)}
                    className="group inline-flex items-center gap-1.5 rounded-md py-0.5 transition-colors hover:text-ink"
                  >
                    {column.label}
                    <SortIcon active={active} direction={sort.direction} />
                  </button>
                </th>
              )
            })}
            <th scope="col" className="py-2.5 pr-5 pl-4 text-right text-xs font-semibold text-ink-soft sm:pr-6">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {users.map((user) => (
            <UserRow key={user.id} user={user} variant={variant} onView={onView} />
          ))}
        </tbody>
      </table>
    </div>
  )
})
