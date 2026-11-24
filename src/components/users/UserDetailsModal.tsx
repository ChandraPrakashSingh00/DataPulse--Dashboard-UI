import { Briefcase, Building, CalendarDays, Copy, GraduationCap, Mail, MapPin, Phone, Shield, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useToast } from '../../hooks/useToast'
import type { User } from '../../types/user'
import { capitalize, formatDate } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Badge, StatusBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3">
      <Icon size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="truncate text-sm font-semibold text-ink" title={value}>
          {value || '—'}
        </dd>
      </div>
    </div>
  )
}

export function UserDetailsModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  const { notify } = useToast()

  const copyEmail = async () => {
    if (!user) return
    try {
      await navigator.clipboard.writeText(user.email)
      notify({ variant: 'success', title: 'Email copied', description: user.email })
    } catch {
      notify({ variant: 'error', title: 'Copy failed', description: 'Clipboard access is blocked in this browser.' })
    }
  }

  return (
    <Modal
      open={user !== null}
      onClose={onClose}
      size="lg"
      title="User details"
      description={user ? `User #${user.id} · fetched from DummyJSON` : undefined}
      footer={
        user && (
          <>
            <Button variant="secondary" leftIcon={Copy} onClick={() => void copyEmail()}>
              Copy email
            </Button>
            <a
              href={`mailto:${user.email}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              <Mail size={16} aria-hidden />
              Send email
            </a>
          </>
        )
      }
    >
      {user && (
        <div>
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Avatar name={user.fullName} src={user.image} size="xl" className="ring-4 ring-primary-50" />
            <div className="min-w-0">
              <h3 className="text-xl font-bold tracking-tight text-ink">{user.fullName}</h3>
              <p className="text-sm text-muted">
                @{user.username} · {user.jobTitle}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                <StatusBadge status={user.status} />
                <Badge tone="blue">
                  <Shield size={12} aria-hidden />
                  {capitalize(user.role)}
                </Badge>
                <Badge>{user.department}</Badge>
              </div>
            </div>
          </div>

          <dl className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <DetailRow icon={Mail} label="Email" value={user.email} />
            <DetailRow icon={Phone} label="Phone" value={user.phone} />
            <DetailRow icon={Building} label="Company" value={user.companyName} />
            <DetailRow icon={Briefcase} label="Job title" value={user.jobTitle} />
            <DetailRow icon={MapPin} label="Location" value={[user.city, user.state, user.country].filter(Boolean).join(', ')} />
            <DetailRow icon={GraduationCap} label="University" value={user.university} />
            <DetailRow icon={UserRound} label="Age · Gender" value={`${user.age} · ${capitalize(user.gender)}`} />
            <DetailRow icon={CalendarDays} label="Joined on" value={formatDate(user.joinedAt)} />
          </dl>
          <p className="mt-4 text-xs text-muted">
            Status and join date are simulated – the DummyJSON API doesn’t provide them.
          </p>
        </div>
      )}
    </Modal>
  )
}
