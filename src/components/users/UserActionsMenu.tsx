import { Copy, EllipsisVertical, Eye, Mail } from 'lucide-react'
import { memo } from 'react'
import { useToast } from '../../hooks/useToast'
import type { User } from '../../types/user'
import { DropdownMenu, MenuItem } from '../ui/DropdownMenu'

interface UserActionsMenuProps {
  user: User
  onView: (user: User) => void
}

export const UserActionsMenu = memo(function UserActionsMenu({ user, onView }: UserActionsMenuProps) {
  const { notify } = useToast()

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email)
      notify({ variant: 'success', title: 'Email copied', description: user.email })
    } catch {
      notify({ variant: 'error', title: 'Copy failed', description: 'Clipboard access is blocked in this browser.' })
    }
  }

  return (
    <DropdownMenu
      label={`Actions for ${user.fullName}`}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={`Actions for ${user.fullName}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink aria-expanded:bg-slate-100 aria-expanded:text-ink"
        >
          <EllipsisVertical size={17} aria-hidden />
        </button>
      )}
    >
      <MenuItem icon={Eye} onSelect={() => onView(user)}>
        View details
      </MenuItem>
      <MenuItem icon={Copy} onSelect={() => void copyEmail()}>
        Copy email
      </MenuItem>
      <MenuItem
        icon={Mail}
        onSelect={() => {
          window.location.href = `mailto:${user.email}`
        }}
      >
        Send email
      </MenuItem>
    </DropdownMenu>
  )
})
