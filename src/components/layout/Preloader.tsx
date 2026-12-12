import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { introDone } from '../../lib/store'
import { site } from '../../content/site'
import { useScroll } from '../../providers/SmoothScroll'

const KEY = 'blessing:intro-seen'

function shouldPlay() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem(KEY) !== '1'
  } catch {
    return true
  }
}

/**
 * Prelude: a gold thread draws the monogram ring, then the ivory veil lifts
 * onto the hero. Once per session, ≤ 2s, click to skip. Skipped entirely under
 * reduced motion. Its first frame is also static HTML in index.html, so the
 * brand appears before any JavaScript has loaded.
 */
export function Preloader() {
  const [play] = useState(shouldPlay)
  const [done, setDone] = useState(!play)
  const root = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const { lock, unlock } = useScroll()

  useEffect(() => {
    if (!play) introDone.set(true)
  }, [play])

  useGSAP(
    () => {
      if (!play) return
      lock()
      // Release exactly once, whether the intro finishes or the component unmounts
      let released = false
      const release = () => {
        if (released) return
        released = true
        unlock()
      }
      try {
        sessionStorage.setItem(KEY, '1')
      } catch {
        /* storage unavailable: intro simply plays again next time */
      }
      const ring = root.current!.querySelector<SVGCircleElement>('circle')!
      // Circumference of r=48 computed, not measured: reading it from the DOM
      // would force a full-page layout in the middle of the first render
      const length = 2 * Math.PI * 48
      tl.current = gsap
        .timeline({ delay: 0.15 })
        // The "B" and the line are already on screen (painted from index.html),
        // so the intro only draws the thread around them, then lifts the veil.
        .fromTo(ring, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut' })
        .add(() => {
          introDone.set(true)
          release()
        }, 1.45)
        .to('[data-pre-inner]', { yPercent: -30, autoAlpha: 0, duration: 0.7, ease: 'power3.in' }, 1.35)
        .to(root.current, { yPercent: -100, duration: 1.05, ease: 'power3.inOut' }, 1.45)
        .add(() => setDone(true))
      return release
    },
    { scope: root },
  )

  if (done) return null

  return (
    <div
      ref={root}
      aria-hidden
      onClick={() => tl.current?.timeScale(3)}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ivory text-ink"
    >
      <div data-pre-inner className="flex flex-col items-center gap-6">
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
            <circle cx="50" cy="50" r="48" fill="none" stroke="var(--color-gold)" strokeWidth="0.8" />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center overflow-hidden">
            <span data-pre-letter className="serif-italic block text-[4.25rem] leading-none">
              B
            </span>
          </span>
        </div>
        <p data-pre-label className="label text-stone">
          {site.wordmark} · {site.descriptor}
        </p>
      </div>
    </div>
  )
}
