/**
 * Small deterministic random helpers. Mock data must be stable between renders
 * and refreshes, so everything is seeded rather than using Math.random().
 */

/** Mulberry32 – a fast 32-bit seeded PRNG returning floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a string hash → unsigned 32-bit integer. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** A stable float in [0, 1) for a given key + salt. */
export function seededUnit(key: string | number, salt: string): number {
  return mulberry32(hashString(`${salt}:${key}`))()
}
