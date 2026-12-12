import { gsap, MQ, ScrollTrigger } from '../lib/gsap'
import { useDeferredGSAP } from '../lib/defer'

/**
 * Site-wide, attribute-driven scroll effects, created once in one GSAP
 * context (deferred until after first paint, cleaned up on unmount) instead of
 * per-component listeners.
 *
 *   data-reveal         block rises & fades in (paragraphs, small UI). Never split
 *   data-draw           hairline draws left → right (Thread motif)
 *   data-reveal-img     image frame opens upward, image settles from a zoom; batched & staggered
 *   data-parallax="n"   layered depth. n = travel in vh across the viewport pass:
 *                       positive = foreground (faster than the page), negative = background (slower).
 *                       Keep |n| ≤ 12. Halved below 1024px.
 *   data-window         dark chapter opens like a window as it arrives (section transition, desktop only)
 *
 * Everything is skipped under prefers-reduced-motion: content is simply there.
 * Runs after every section has mounted (App-level effect), so the pinned
 * sections above already exist when these positions are measured.
 */
export function useScrollEffects() {
  useDeferredGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add({ motion: MQ.motion, desktop: '(min-width: 1024px)' }, (ctx) => {
      const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean }
      if (!motion) return

      // Blocks
      gsap.set('[data-reveal]', { autoAlpha: 0, y: 28 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
      })

      // Hairlines
      gsap.set('[data-draw]', { scaleX: 0, transformOrigin: '0% 50%' })
      ScrollTrigger.batch('[data-draw]', {
        start: 'top 92%',
        once: true,
        onEnter: (els) => gsap.to(els, { scaleX: 1, duration: 1.4, ease: 'expo.inOut', stagger: 0.1 }),
      })

      // Gallery image reveals (staggered when several enter together)
      const frames = gsap.utils.toArray<HTMLElement>('[data-reveal-img]')
      const imgOf = (els: Element[]) => els.map((el) => el.querySelector('img')).filter(Boolean)
      gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(imgOf(frames), { scale: 1.25 })
      ScrollTrigger.batch(frames, {
        start: 'top 92%',
        once: true,
        onEnter: (els) => {
          gsap.to(els, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: 0.12 })
          gsap.to(imgOf(els), { scale: 1, duration: 2, ease: 'expo.out', stagger: 0.12 })
        },
      })

      // Layered parallax
      const factor = desktop ? 1 : 0.5
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const travel = () => (Number(el.dataset.parallax) * factor * window.innerHeight) / 100
        gsap.fromTo(
          el,
          { y: () => travel() },
          {
            y: () => -travel(),
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          },
        )
      })

      // Window transition into dark chapters: inset edges close as the section arrives.
      // Desktop only: a scrubbed clip-path repaints the whole (very tall) section on
      // every scroll frame, which phones pay for in jank; at phone widths the 3% inset
      // was barely visible anyway.
      if (!desktop) return
      gsap.utils.toArray<HTMLElement>('[data-window]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(7% 5% 0% 5%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true },
          },
        )
      })
    })

    return () => mm.revert()
  })
}
