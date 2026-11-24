export type PageToken = number | 'start-ellipsis' | 'end-ellipsis'

/** 1 … 4 5 6 … 20 – always shows first, last and the neighbours of the current page. */
export function getPageTokens(current: number, total: number, siblings = 1): PageToken[] {
  const totalSlots = siblings * 2 + 5
  if (total <= totalSlots) return Array.from({ length: total }, (_, i) => i + 1)

  const left = Math.max(current - siblings, 2)
  const right = Math.min(current + siblings, total - 1)
  const showLeftDots = left > 3
  const showRightDots = right < total - 2
  const edgeCount = 3 + siblings * 2

  if (!showLeftDots) {
    return [...Array.from({ length: edgeCount }, (_, i) => i + 1), 'end-ellipsis', total]
  }
  if (!showRightDots) {
    return [1, 'start-ellipsis', ...Array.from({ length: edgeCount }, (_, i) => total - edgeCount + 1 + i)]
  }
  return [1, 'start-ellipsis', ...Array.from({ length: right - left + 1 }, (_, i) => left + i), 'end-ellipsis', total]
}
