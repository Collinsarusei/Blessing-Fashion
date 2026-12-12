import { useRef } from 'react'
import { gsap, MQ, pinType } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { Media } from '../ui/Media'
import { RevealText } from '../ui/RevealText'

/**
 * A breath between chapters: cloth in deep parallax and a single line.
 * Layers: the photograph settles slowly (background) while the line drifts
 * faster (foreground). On desktop the interlude then holds still and the
 * next chapter slides over it like a turned page (pinSpacing: false, so the
 * page length is unchanged), the cloth dimming and receding underneath.
 */
export function Interlude() {
  const root = useRef<HTMLElement>(null)

  useDeferredGSAP(
    () => {
      const section = root.current!
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-interlude-img]',
          { scale: 1.14 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: true } },
        )
      })
      mm.add(MQ.desktop, () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'bottom bottom',
              end: () => `+=${section.offsetHeight}`,
              pin: true,
              pinType: pinType(),
              pinSpacing: false,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .to('[data-interlude-shade]', { opacity: 0.75 }, 0)
          .to('[data-interlude-img]', { scale: 0.94, yPercent: -4 }, 0)
          .to('[data-interlude-line]', { yPercent: -60, autoAlpha: 0 }, 0)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      data-theme="dark"
      aria-label="Interlude"
      className="relative flex h-[85svh] min-h-[30rem] items-center overflow-hidden bg-ink text-ivory"
    >
      <div data-interlude-img className="absolute inset-0">
        <Media slot="interlude-cloth" fill parallax={10} sizes="100vw" className="bg-ink" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-ink/35" />
      <div data-interlude-shade aria-hidden className="absolute inset-0 bg-ink opacity-0" />
      <div data-parallax="7" className="page relative text-center">
        <div data-interlude-line>
          <p className="label text-gold">Interlude</p>
          <RevealText as="p" by="words" className="statement mx-auto mt-6 max-w-4xl text-h2">
            Cloth remembers the hands that shaped it.
          </RevealText>
        </div>
      </div>
    </section>
  )
}
