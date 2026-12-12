import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// Mobile browsers resize the viewport when the address bar shows/hides;
// ignoring that prevents pinned sections from jumping.
ScrollTrigger.config({ ignoreMobileResize: true })

/** Motion tokens (mirror of --ease-* in tokens.css). See BLUEPRINT §5.2 */
export const ease = {
  silk: 'expo.out',
  drape: 'power3.inOut',
  thread: 'none',
} as const

export const dur = { micro: 0.2, short: 0.45, base: 0.9, long: 1.4 } as const

/** gsap.matchMedia conditions shared by every animated component */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  fine: '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
} as const

/**
 * How pinned sections are held in place. With a fine pointer, Lenis drives the
 * scroll on GSAP's ticker, so transform pinning stays frame-perfect and,
 * unlike position: fixed, never registers as a layout shift (CLS).
 * Touch devices scroll natively off the main thread, where fixed is smoother.
 */
export const pinType = (): 'fixed' | 'transform' =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'transform' : 'fixed'

export { gsap, ScrollTrigger, SplitText, useGSAP }
