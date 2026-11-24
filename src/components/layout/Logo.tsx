import { Link } from 'react-router-dom'

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link to="/" onClick={onNavigate} className="group flex items-center gap-3 rounded-xl" aria-label="DataPulse home">
      <span className="flex h-10 items-end gap-[3px]" aria-hidden>
        <span className="h-4 w-[7px] rounded-[3px] bg-primary-500 transition-all duration-300 group-hover:h-5" />
        <span className="h-6 w-[7px] rounded-[3px] bg-primary-500 transition-all duration-300 group-hover:h-7" />
        <span className="h-8 w-[7px] rounded-[3px] bg-primary-400 transition-all duration-300 group-hover:h-9" />
      </span>
      <span className="leading-tight">
        <span className="block text-xl font-extrabold tracking-tight text-white">DataPulse</span>
        <span className="block text-[11px] font-medium text-slate-400">Analytics Dashboard</span>
      </span>
    </Link>
  )
}
