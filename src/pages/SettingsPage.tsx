import { Bell, CalendarDays, RotateCcw, SlidersHorizontal, TriangleExclamationPoint, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProfileForm } from '../components/settings/ProfileForm'
import { Button } from '../components/ui/Button'
import { Card, CardHeader } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Select } from '../components/ui/Select'
import { Toggle } from '../components/ui/Toggle'
import { DATE_RANGES } from '../constants/dateRanges'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useExportHistory } from '../hooks/useExport'
import { useSettings } from '../hooks/useSettings'
import { useToast } from '../hooks/useToast'
import { useUsers } from '../hooks/useUsers'
import type { NotificationSettings, PreferenceSettings } from '../types/settings'

const TABS = [
  { value: 'profile' as const, label: 'Profile' },
  { value: 'preferences' as const, label: 'Preferences' },
  { value: 'notifications' as const, label: 'Notifications' },
]
type Tab = (typeof TABS)[number]['value']

function isTab(value: string | null): value is Tab {
  return TABS.some((tab) => tab.value === value)
}

const RANGE_OPTIONS = DATE_RANGES.map((range) => ({ value: range.key, label: range.label }))

const NOTIFICATION_ITEMS: ReadonlyArray<{ key: keyof NotificationSettings; label: string; description: string }> = [
  { key: 'newUserAlerts', label: 'New user alerts', description: 'Get notified when new users sign up.' },
  { key: 'weeklyDigest', label: 'Weekly digest', description: 'A Monday summary of KPIs and trends.' },
  { key: 'reportReady', label: 'Report ready', description: 'Let me know when a scheduled report is generated.' },
  { key: 'productUpdates', label: 'Product updates', description: 'News about DataPulse features and releases.' },
]

export default function SettingsPage() {
  useDocumentTitle('Settings')
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: Tab = isTab(tabParam) ? tabParam : 'profile'

  const { settings, updatePreferences, updateNotifications, resetSettings } = useSettings()
  const { clearHistory, records } = useExportHistory()
  const { users } = useUsers()
  const { notify } = useToast()
  const [confirmReset, setConfirmReset] = useState(false)

  const departments = useMemo(() => [...new Set(users.map((u) => u.department))].sort(), [users])

  const savePreference = (patch: Partial<PreferenceSettings>, message: string) => {
    updatePreferences(patch)
    notify({ variant: 'success', title: 'Preference saved', description: message })
  }

  const saveNotification = (key: keyof NotificationSettings, value: boolean, label: string) => {
    updateNotifications({ [key]: value })
    notify({ variant: 'success', title: `${label} ${value ? 'enabled' : 'disabled'}` })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, preferences and notifications."
        actions={
          <SegmentedControl
            label="Settings section"
            size="md"
            options={TABS}
            value={tab}
            onChange={(value) => setSearchParams({ tab: value }, { replace: true })}
          />
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          {tab === 'profile' && (
            <Card>
              <CardHeader icon={UserRound} title="Profile" subtitle="Shown in the sidebar and account menu" />
              <div className="px-5 pt-5 pb-6 sm:px-6">
                {/* Remount on external changes (e.g. reset) so the form picks up fresh values. */}
                <ProfileForm key={JSON.stringify(settings.profile)} departments={departments} />
              </div>
            </Card>
          )}

          {tab === 'preferences' && (
            <Card>
              <CardHeader icon={SlidersHorizontal} title="Preferences" subtitle="Changes are saved automatically" />
              <div className="divide-y divide-line-soft px-5 pb-2 sm:px-6">
                <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">Default date range</p>
                    <p className="mt-0.5 text-sm text-muted">Used when the Dashboard and Analytics pages open.</p>
                  </div>
                  <Select
                    label="Default date range"
                    hideLabel
                    icon={CalendarDays}
                    options={RANGE_OPTIONS}
                    value={settings.preferences.defaultRange}
                    onChange={(value) =>
                      savePreference(
                        { defaultRange: value },
                        `Default range set to ${RANGE_OPTIONS.find((o) => o.value === value)?.label}.`,
                      )
                    }
                    className="w-full sm:w-48"
                  />
                </div>
                <Toggle
                  label="Auto-refresh data"
                  description="Re-fetch users from the API every 5 minutes in the background."
                  checked={settings.preferences.autoRefresh}
                  onChange={(value) =>
                    savePreference({ autoRefresh: value }, value ? 'Data will refresh every 5 minutes.' : 'Auto-refresh turned off.')
                  }
                />
                <Toggle
                  label="Chart animations"
                  description="Animate charts when they load. Always off if your OS requests reduced motion."
                  checked={settings.preferences.chartAnimations}
                  onChange={(value) =>
                    savePreference({ chartAnimations: value }, value ? 'Charts will animate.' : 'Chart animations disabled.')
                  }
                />
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card>
              <CardHeader icon={Bell} title="Email notifications" subtitle="Changes are saved automatically" />
              <div className="divide-y divide-line-soft px-5 pb-2 sm:px-6">
                {NOTIFICATION_ITEMS.map((item) => (
                  <Toggle
                    key={item.key}
                    label={item.label}
                    description={item.description}
                    checked={settings.notifications[item.key]}
                    onChange={(value) => saveNotification(item.key, value, item.label)}
                  />
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader title="Plan" subtitle="Your current subscription" />
            <div className="px-5 pt-4 pb-5 sm:px-6">
              <p className="text-2xl font-extrabold tracking-tight text-ink">
                {settings.plan === 'pro' ? 'DataPulse Pro' : 'Starter'}
              </p>
              <p className="mt-1 text-sm text-muted">
                {settings.plan === 'pro'
                  ? 'Advanced analytics, unlimited reports and priority support.'
                  : 'Upgrade from the sidebar to unlock advanced analytics.'}
              </p>
            </div>
          </Card>

          <Card className="border-red-100">
            <CardHeader icon={TriangleExclamationPoint} title="Danger zone" subtitle="These actions can’t be undone" />
            <div className="space-y-3 px-5 pt-4 pb-5 sm:px-6">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  clearHistory()
                  notify({ variant: 'success', title: 'Export history cleared' })
                }}
                disabled={records.length === 0}
              >
                Clear export history ({records.length})
              </Button>
              <Button variant="danger" fullWidth leftIcon={RotateCcw} onClick={() => setConfirmReset(true)}>
                Reset all settings
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        size="sm"
        title="Reset all settings?"
        description="Profile, preferences, notifications and plan will return to their defaults."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetSettings()
                setConfirmReset(false)
                notify({ variant: 'success', title: 'Settings reset', description: 'Defaults have been restored.' })
              }}
            >
              Reset settings
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-soft">Your exported files are not affected.</p>
      </Modal>
    </div>
  )
}
