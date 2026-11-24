import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from '../components/layout/Navbar'
import { Sidebar } from '../components/layout/Sidebar'
import { PageLoader } from '../components/ui/PageLoader'

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  const openSidebar = useCallback(() => setMobileOpen(true), [])
  const closeSidebar = useCallback(() => setMobileOpen(false), [])

  // Scroll to top on page change.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // Lock body scroll and support Escape while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return undefined
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  // Close the drawer if the viewport grows to desktop size.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-primary-500 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile / tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-[2px]" onClick={closeSidebar} aria-hidden />
          <div className="relative h-full w-64 animate-slide-in-left shadow-2xl">
            <Sidebar onClose={closeSidebar} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <Navbar onOpenSidebar={openSidebar} />
        <main id="main-content" className="mx-auto max-w-[1600px] px-4 pt-2 pb-10 sm:px-6 lg:px-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
