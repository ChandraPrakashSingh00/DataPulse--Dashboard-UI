import { LoaderCircle } from 'lucide-react'

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status">
      <LoaderCircle size={28} className="animate-spin text-primary-500" aria-hidden />
      <span className="sr-only">Loading page…</span>
    </div>
  )
}
