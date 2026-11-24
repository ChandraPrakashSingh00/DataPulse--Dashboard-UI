import { ArrowRight, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../../hooks/useSettings'
import { UpgradeModal } from '../layout/UpgradeModal'

/** Decorative mini bar illustration (not data). */
function Illustration() {
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-end gap-1" aria-hidden>
      {[34, 50, 42, 66, 80].map((height, i) => (
        <span
          key={i}
          className="w-3 rounded-t-[4px] bg-primary-500 transition-all duration-500 group-hover:opacity-100"
          style={{ height: `${height}%`, opacity: 0.45 + i * 0.13 }}
        />
      ))}
      <Sparkles size={18} className="absolute -top-1 right-0 text-primary-400" />
    </div>
  )
}

export function InsightsCard() {
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const isPro = settings.plan === 'pro'

  return (
    <section className="group relative overflow-hidden rounded-2xl border border-primary-100 bg-linear-to-br from-primary-50 via-white to-primary-100/60 p-5 shadow-card">
      <div className="flex items-center gap-4">
        <Illustration />
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">{isPro ? 'Pro insights unlocked' : 'Need Advanced Insights?'}</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {isPro
              ? 'Dig into funnels, traffic sources and audience breakdowns.'
              : 'Unlock deeper analytics with DataPulse Pro.'}
          </p>
          {isPro ? (
            <Link
              to="/analytics"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              Explore analytics
              <ArrowRight size={15} aria-hidden />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-500 px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-primary-600"
            >
              Upgrade Now
            </button>
          )}
        </div>
      </div>
      <UpgradeModal open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
