import { ChevronDown, LogOut, SlidersHorizontal, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../hooks/useToast'
import { getInitials } from '../../utils/format'
import { DropdownMenu, MenuDivider, MenuItem } from '../ui/DropdownMenu'

export function UserMenu() {
  const navigate = useNavigate()
  const { notify } = useToast()
  const { settings } = useSettings()
  const { fullName, email } = settings.profile

  return (
    <DropdownMenu
      label="Account menu"
      width={240}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          aria-label={`Account menu for ${fullName}`}
          className="group flex items-center gap-1.5 rounded-full p-0.5 transition-colors hover:bg-slate-200/60"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-500 text-[15px] font-bold text-white shadow-card ring-2 ring-white transition-transform group-hover:scale-[1.03]">
            {getInitials(fullName)}
          </span>
          <ChevronDown
            size={16}
            className={`hidden text-muted transition-transform sm:block ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
      )}
    >
      <div className="px-2.5 py-2">
        <p className="truncate text-sm font-semibold text-ink">{fullName}</p>
        <p className="truncate text-xs text-muted">{email}</p>
      </div>
      <MenuDivider />
      <MenuItem icon={UserRound} onSelect={() => navigate('/settings?tab=profile')}>
        Profile
      </MenuItem>
      <MenuItem icon={SlidersHorizontal} onSelect={() => navigate('/settings?tab=preferences')}>
        Preferences
      </MenuItem>
      <MenuDivider />
      <MenuItem
        icon={LogOut}
        tone="danger"
        onSelect={() =>
          notify({
            variant: 'info',
            title: 'Demo workspace',
            description: 'Sign-out is disabled in this portfolio demo.',
          })
        }
      >
        Sign out
      </MenuItem>
    </DropdownMenu>
  )
}
