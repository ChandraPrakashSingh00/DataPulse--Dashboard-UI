import { LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '../../utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'soft' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-500 text-white shadow-sm shadow-primary-500/20 hover:bg-primary-600 active:bg-primary-700 disabled:bg-primary-300',
  secondary:
    'border border-line bg-white text-ink shadow-xs hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 disabled:text-muted',
  outline:
    'border border-primary-200 bg-white text-primary-600 shadow-xs hover:border-primary-300 hover:bg-primary-50 active:bg-primary-100 disabled:text-primary-300',
  soft: 'bg-primary-50 text-primary-600 hover:bg-primary-100 active:bg-primary-200 disabled:text-primary-300',
  ghost: 'text-ink-soft hover:bg-slate-100 hover:text-ink active:bg-slate-200 disabled:text-slate-300',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800 disabled:bg-red-300',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
}

const ICON_SIZES: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 }

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  loading?: boolean
  /** Spin the left icon instead of swapping it for a spinner (e.g. a refresh icon). */
  spinIcon?: boolean
  fullWidth?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  loading = false,
  spinIcon = false,
  fullWidth = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const iconSize = ICON_SIZES[size]
  const showSpinner = loading && !spinIcon
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-all duration-150 select-none disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {showSpinner ? (
        <LoaderCircle size={iconSize} className="animate-spin" aria-hidden />
      ) : (
        LeftIcon && <LeftIcon size={iconSize} className={cn(loading && spinIcon && 'animate-spin')} aria-hidden />
      )}
      {children}
      {RightIcon && <RightIcon size={iconSize} aria-hidden />}
    </button>
  )
}

export interface IconButtonProps extends ComponentProps<'button'> {
  icon: LucideIcon
  label: string
  size?: 'sm' | 'md'
  variant?: 'ghost' | 'secondary'
}

export function IconButton({
  icon: Icon,
  label,
  size = 'md',
  variant = 'ghost',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40',
        size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
        variant === 'ghost'
          ? 'hover:bg-slate-100 hover:text-ink'
          : 'border border-line bg-white shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-ink',
        className,
      )}
      {...props}
    >
      <Icon size={size === 'sm' ? 16 : 18} aria-hidden />
    </button>
  )
}
