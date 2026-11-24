import { useCallback, useEffect, useState, type SetStateAction } from 'react'

function read<T>(key: string, fallback: T, hydrate?: (stored: unknown) => T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed: unknown = JSON.parse(raw)
    return hydrate ? hydrate(parsed) : (parsed as T)
  } catch {
    // Corrupt JSON or storage disabled (private mode) – fall back gracefully.
    return fallback
  }
}

/**
 * `useState` that persists to localStorage and stays in sync across tabs.
 * `hydrate` validates/migrates whatever was stored before it is trusted.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  hydrate?: (stored: unknown) => T,
): [T, (value: SetStateAction<T>) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback, hydrate))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Quota exceeded or storage unavailable – the in-memory state still works.
    }
  }, [key, value])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || event.newValue === null) return
      try {
        const parsed: unknown = JSON.parse(event.newValue)
        setValue(hydrate ? hydrate(parsed) : (parsed as T))
      } catch {
        /* ignore malformed cross-tab writes */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key, hydrate])

  const update = useCallback((next: SetStateAction<T>) => setValue(next), [])
  return [value, update]
}
