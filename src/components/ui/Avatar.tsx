import { memo, useState } from 'react'
import { cn } from '../../utils/cn'
import { getInitials } from '../../utils/format'
import { hashString } from '../../utils/random'

const PALETTE = [
  'bg-primary-100 text-primary-700',
  'bg-emerald-100 text-emerald-700',
  'bg-violet-100 text-violet-700',
  'bg-orange-100 text-orange-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
] as const

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-2xl',
} as const

interface AvatarProps {
  name: string
  src?: string
  size?: keyof typeof SIZES
  className?: string
}

/** Image avatar that falls back to coloured initials if the image fails or is missing. */
export const Avatar = memo(function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src
  const tone = PALETTE[hashString(name) % PALETTE.length]

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ring-2 ring-white select-none',
        SIZES[size],
        !showImage && tone,
        showImage && 'bg-slate-100',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span aria-hidden>{getInitials(name)}</span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  )
})
