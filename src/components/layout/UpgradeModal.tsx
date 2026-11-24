import { Check, Crown } from 'lucide-react'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../hooks/useToast'
import { cn } from '../../utils/cn'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

const PLANS = [
  {
    tier: 'free' as const,
    name: 'Starter',
    price: '₹0',
    features: ['Core dashboard & KPIs', 'Users management', 'CSV exports', '5 saved reports'],
  },
  {
    tier: 'pro' as const,
    name: 'Pro',
    price: '₹1,499',
    features: [
      'Everything in Starter',
      'Advanced analytics & funnels',
      'Unlimited reports & history',
      'Auto-refresh & scheduled digests',
      'Priority support',
    ],
  },
]

export function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, setPlan } = useSettings()
  const { notify } = useToast()
  const isPro = settings.plan === 'pro'

  const choose = (tier: 'free' | 'pro') => {
    setPlan(tier)
    onClose()
    notify(
      tier === 'pro'
        ? { variant: 'success', title: 'Welcome to DataPulse Pro', description: 'Your 14-day Pro trial is now active.' }
        : { variant: 'info', title: 'Plan changed', description: 'You are now on the Starter plan.' },
    )
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isPro ? 'Manage your plan' : 'Upgrade to DataPulse Pro'}
      description="Demo billing – no payment details are collected."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const current = settings.plan === plan.tier
          const highlighted = plan.tier === 'pro'
          return (
            <div
              key={plan.tier}
              className={cn(
                'flex flex-col rounded-2xl border p-5',
                highlighted ? 'border-primary-200 bg-primary-50/50 ring-1 ring-primary-100' : 'border-line',
              )}
            >
              <div className="flex items-center gap-2">
                {highlighted && <Crown size={18} className="text-primary-500" aria-hidden />}
                <h3 className="text-base font-bold text-ink">{plan.name}</h3>
                {current && (
                  <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-primary-600 ring-1 ring-primary-100">
                    Current plan
                  </span>
                )}
              </div>
              <p className="mt-3">
                <span className="text-3xl font-extrabold tracking-tight text-ink">{plan.price}</span>
                <span className="text-sm text-muted"> / month</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink-soft">
                    <Check size={16} className="mt-0.5 shrink-0 text-primary-500" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-5"
                fullWidth
                variant={highlighted ? 'primary' : 'secondary'}
                disabled={current}
                onClick={() => choose(plan.tier)}
              >
                {current ? 'Current plan' : plan.tier === 'pro' ? 'Start Pro trial' : 'Switch to Starter'}
              </Button>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}
