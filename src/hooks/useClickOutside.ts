import { useEffect, useRef, type RefObject } from 'react'

/**
 * Calls `handler` on a pointer-down outside every ref'd element, or on Escape.
 * Handler and refs are read through refs so callers don't need to memoise them.
 */
export function useClickOutside(
  refs: ReadonlyArray<RefObject<HTMLElement | null>>,
  handler: () => void,
  enabled = true,
): void {
  const latest = useRef({ refs, handler })
  useEffect(() => {
    latest.current = { refs, handler }
  })

  useEffect(() => {
    if (!enabled) return undefined

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (latest.current.refs.every((ref) => !ref.current?.contains(target))) latest.current.handler()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') latest.current.handler()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [enabled])
}
