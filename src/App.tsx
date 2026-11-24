import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ExportHistoryProvider } from './context/ExportHistoryProvider'
import { SettingsProvider } from './context/SettingsProvider'
import { ToastProvider } from './context/ToastProvider'
import { UsersProvider } from './context/UsersProvider'
import { DashboardLayout } from './layouts/DashboardLayout'

// Route-level code splitting: each page (and its chart code) loads on demand.
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const UsersPage = lazy(() => import('./pages/UsersPage'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <SettingsProvider>
          <UsersProvider>
            <ExportHistoryProvider>
              <BrowserRouter>
                <Routes>
                  <Route element={<DashboardLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="users" element={<UsersPage />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </ExportHistoryProvider>
          </UsersProvider>
        </SettingsProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
