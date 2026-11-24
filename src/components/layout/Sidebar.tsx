import { ChevronRight, Crown, Rocket, X } from 'lucide-react'
import { memo, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../constants/navigation'
import { useSettings } from '../../hooks/useSettings'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'
import { Logo } from './Logo'
import { UpgradeModal } from './UpgradeModal'

interface SidebarProps {
  /** Mobile drawer only: closes the drawer. */
  onClose?: () => void
}

export const Sidebar = memo(function Sidebar({ onClose }: SidebarProps) {
  const { settings } = useSettings()
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const isPro = settings.plan === 'pro'

  return (
    <aside className="flex h-full w-64 flex-col bg-navy-900 text-slate-300" aria-label="Sidebar">
      <div className="flex items-center justify-between px-6 pt-6 pb-8">
        <Logo onNavigate={onClose} />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} aria-hidden />
          </button>
        )}
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-1.5">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={20}
                      className={cn(
                        'shrink-0 transition-transform duration-150 group-hover:scale-105',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-white',
                      )}
                      aria-hidden
                    />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-4 pb-4">
        <div className="relative overflow-hidden rounded-2xl bg-navy-800 p-5 text-center ring-1 ring-white/5">
          <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-primary-500/20 blur-2xl" />
          {isPro ? (
            <Crown size={28} className="mx-auto text-amber-300" aria-hidden />
          ) : (
            <Rocket size={28} className="mx-auto text-primary-400" aria-hidden />
          )}
          <p className="mt-3 text-sm font-bold text-white">{isPro ? 'DataPulse Pro' : 'Upgrade to Pro'}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {isPro ? 'Advanced analytics unlocked' : 'Get access to advanced analytics'}
          </p>
          <button
            type="button"
            onClick={() => setUpgradeOpen(true)}
            className={cn(
              'mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150',
              isPro
                ? 'bg-white/10 text-white hover:bg-white/15'
                : 'bg-primary-500 text-white shadow-lg shadow-primary-500/30 hover:bg-primary-600',
            )}
          >
            {isPro ? 'Manage Plan' : 'Upgrade Plan'}
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.06] p-3">
        <Link
          to="/settings"
          onClick={onClose}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.06]"
        >
          <Avatar name={settings.profile.fullName} size="md" className="ring-navy-700" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{settings.profile.fullName}</span>
            <span className="block truncate text-xs text-slate-400">{settings.profile.jobTitle}</span>
          </span>
          <ChevronRight size={16} className="text-slate-500" aria-hidden />
        </Link>
      </div>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </aside>
  )
})
