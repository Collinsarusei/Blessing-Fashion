import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react'
import type Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { useFinePointer, useReducedMotion } from '../hooks/useMediaQuery'

type ScrollTarget = string | number | HTMLElement
type ScrollApi = {
  scrollTo: (target: ScrollTarget, opts?: { offset?: number; immediate?: boolean }) => void
  lock: () => void
  unlock: () => void
}

const ScrollContext = createContext<ScrollApi | null>(null)

const drape = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Lenis smooth scrolling on desktop / fine-pointer devices only.
 * Touch devices keep native momentum scrolling; reduced motion disables it entirely.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const locks = useRef(0)
  const reduced = useReducedMotion()
  const fine = useFinePointer()

  useEffect(() => {
    if (reduced || !fine) return
    // Loaded on demand: phones and tablets never use it, so they never download it.
    // Until it arrives, scrolling (and scrollTo below) is simply native.
    let cancelled = false
    let teardown: (() => void) | undefined
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })
      lenisRef.current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      if (locks.current > 0) lenis.stop()
      teardown = () => {
        gsap.ticker.remove(tick)
        gsap.ticker.lagSmoothing(500, 33) // GSAP's defaults
        lenis.destroy()
        lenisRef.current = null
      }
    })
    return () => {
      cancelled = true
      teardown?.()
    }
  }, [reduced, fine])

  const scrollTo = useCallback<ScrollApi['scrollTo']>(
    (target, opts = {}) => {
      const lenis = lenisRef.current
      if (lenis) {
        lenis.scrollTo(target, { offset: opts.offset ?? 0, duration: 1.6, easing: drape, immediate: opts.immediate, force: true })
        return
      }
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
      const top =
        typeof el === 'number' ? el : el ? el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0) : 0
      window.scrollTo({ top, behavior: reduced || opts.immediate ? 'auto' : 'smooth' })
    },
    [reduced],
  )

  const lock = useCallback(() => {
    locks.current += 1
    lenisRef.current?.stop()
    document.documentElement.style.overflow = 'hidden'
  }, [])

  const unlock = useCallback(() => {
    locks.current = Math.max(0, locks.current - 1)
    if (locks.current > 0) return
    lenisRef.current?.start()
    document.documentElement.style.overflow = ''
  }, [])

  const api = useMemo(() => ({ scrollTo, lock, unlock }), [scrollTo, lock, unlock])
  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}

export function useScroll() {
  const ctx = useContext(ScrollContext)
  if (!ctx) throw new Error('useScroll must be used inside <SmoothScrollProvider>')
  return ctx
}
