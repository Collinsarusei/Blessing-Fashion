import { useSyncExternalStore } from 'react'

/** Minimal shared store for UI state that several distant components read. */
export function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  const get = () => value
  const set = (next: T) => {
    if (Object.is(next, value)) return
    value = next
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }
  const use = () => useSyncExternalStore(subscribe, get, get)
  return { get, set, subscribe, use }
}

export type Theme = 'light' | 'dark'

/** Theme of the section currently under the fixed header */
export const headerTheme = createStore<Theme>('dark')
/** True once the preloader has lifted (or was skipped) */
export const introDone = createStore(false)
/** Overlays that should stop page scrolling and hide floating UI */
export const overlayOpen = createStore(false)
