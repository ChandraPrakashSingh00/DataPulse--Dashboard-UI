import { CircleCheck, Clock, CircleX, Database, FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ReportSource } from '../../types/common'
import type { UserStatus } from '../../types/user'
import { cn } from '../../utils/cn'

type Tone = 'neutral' | 'blue' | 'green' | 'red' | 'amber' | 'violet'

const TONES: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  blue: 'bg-primary-50 text-primary-700 ring-primary-100',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  red: 'bg-red-50 text-red-700 ring-red-100',
  amber: 'bg-amber-50 text-amber-800 ring-amber-100',
  violet: 'bg-violet-50 text-violet-700 ring-violet-100',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

const STATUS_STYLE: Record<UserStatus, { tone: Tone; icon: typeof CircleCheck }> = {
  Active: { tone: 'green', icon: CircleCheck },
  Inactive: { tone: 'red', icon: CircleX },
  Pending: { tone: 'amber', icon: Clock },
}

/** Status is never colour-only: every badge carries an icon and a label. */
export function StatusBadge({ status }: { status: UserStatus }) {
  const { tone, icon: Icon } = STATUS_STYLE[status]
  return (
    <Badge tone={tone}>
      <Icon size={12} aria-hidden />
      {status}
    </Badge>
  )
}

/** Marks whether data comes from the live API or is generated mock data. */
export function SourceBadge({ source }: { source: ReportSource }) {
  return source === 'live' ? (
    <Badge tone="blue">
      <Database size={12} aria-hidden />
      Live API
    </Badge>
  ) : (
    <Badge tone="violet">
      <FlaskConical size={12} aria-hidden />
      Mock data
    </Badge>
  )
}
