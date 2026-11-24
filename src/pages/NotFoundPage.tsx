import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
        <Compass size={30} aria-hidden />
      </span>
      <p className="mt-6 text-sm font-bold text-primary-600">404</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-ink-soft">The page you’re looking for doesn’t exist or has been moved.</p>
      <Link
        to="/"
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-600"
      >
        <ArrowLeft size={16} aria-hidden />
        Back to dashboard
      </Link>
    </div>
  )
}
