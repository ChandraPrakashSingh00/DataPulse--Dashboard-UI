import { Save } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../hooks/useToast'
import type { ProfileSettings } from '../../types/settings'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'

type Errors = Partial<Record<keyof ProfileSettings, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values: ProfileSettings): Errors {
  const errors: Errors = {}
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter your full name (at least 2 characters).'
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (!values.jobTitle.trim()) errors.jobTitle = 'Job title is required.'
  return errors
}

function Field({
  label,
  name,
  value,
  error,
  onChange,
  type = 'text',
  autoComplete,
}: {
  label: string
  name: keyof ProfileSettings
  value: string
  error?: string
  onChange: (name: keyof ProfileSettings, value: string) => void
  type?: string
  autoComplete?: string
}) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(name, event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-10 w-full rounded-xl border bg-white px-3 text-sm text-ink shadow-xs transition-colors focus:ring-4 focus:outline-none',
          error
            ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10'
            : 'border-line hover:border-slate-300 focus:border-primary-400 focus:ring-primary-500/10',
        )}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

/** Edits the signed-in profile; remount it (via `key`) to reset after an external change. */
export function ProfileForm({ departments }: { departments: readonly string[] }) {
  const { settings, updateProfile } = useSettings()
  const { notify } = useToast()
  const [values, setValues] = useState<ProfileSettings>(settings.profile)
  const [touched, setTouched] = useState(false)
  const departmentId = useId()

  const errors = validate(values)
  const hasErrors = Object.keys(errors).length > 0
  const dirty = (Object.keys(values) as (keyof ProfileSettings)[]).some(
    (key) => values[key].trim() !== settings.profile[key],
  )

  const onChange = (name: keyof ProfileSettings, value: string) => setValues((v) => ({ ...v, [name]: value }))

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched(true)
    if (hasErrors) {
      notify({ variant: 'error', title: 'Please fix the highlighted fields' })
      return
    }
    const trimmed: ProfileSettings = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      jobTitle: values.jobTitle.trim(),
      department: values.department,
    }
    updateProfile(trimmed)
    setValues(trimmed)
    setTouched(false)
    notify({ variant: 'success', title: 'Profile updated', description: 'Your changes have been saved.' })
  }

  const departmentOptions = departments.includes(values.department) ? departments : [values.department, ...departments]

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex items-center gap-4">
        <Avatar name={values.fullName || '?'} size="xl" className="ring-4 ring-primary-50" />
        <div>
          <p className="text-base font-bold text-ink">{values.fullName || 'Your name'}</p>
          <p className="text-sm text-muted">{values.jobTitle || 'Job title'}</p>
          <p className="mt-1 text-xs text-muted">Avatar initials update automatically from your name.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          name="fullName"
          value={values.fullName}
          error={touched ? errors.fullName : undefined}
          onChange={onChange}
          autoComplete="name"
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          value={values.email}
          error={touched ? errors.email : undefined}
          onChange={onChange}
          autoComplete="email"
        />
        <Field
          label="Job title"
          name="jobTitle"
          value={values.jobTitle}
          error={touched ? errors.jobTitle : undefined}
          onChange={onChange}
          autoComplete="organization-title"
        />
        <div>
          <label htmlFor={departmentId} className="mb-1.5 block text-xs font-semibold text-ink-soft">
            Department
          </label>
          <select
            id={departmentId}
            value={values.department}
            onChange={(event) => onChange('department', event.target.value)}
            className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink shadow-xs hover:border-slate-300 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 focus:outline-none"
          >
            {departmentOptions.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-5">
        {dirty && <span className="mr-auto text-xs font-medium text-amber-700">You have unsaved changes</span>}
        <Button
          variant="secondary"
          disabled={!dirty}
          onClick={() => {
            setValues(settings.profile)
            setTouched(false)
          }}
        >
          Discard
        </Button>
        <Button type="submit" leftIcon={Save} disabled={!dirty}>
          Save changes
        </Button>
      </div>
    </form>
  )
}
