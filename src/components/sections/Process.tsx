import { chapterNum } from '../../content/site'
import { useRef, useState } from 'react'
import { gsap, MQ, ScrollTrigger } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { cn } from '../../lib/cn'
import { processSteps, timelines } from '../../content/process'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media } from '../ui/Media'
import { RevealText } from '../ui/RevealText'

/**
 * 05 · From Sketch to Seam
 * Desktop: a sticky photograph changes with each step (veil swap) while a
 * gold thread draws down the steps column. Mobile: a vertical timeline with
 * each step's image inline.
 */
export function Process() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useDeferredGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-thread]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '[data-steps]', start: 'top 55%', end: 'bottom 55%', scrub: 0.4 },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="process" data-theme="light" className="section-y relative bg-ivory">
      <div className="page">
        <div className="grid-page gap-y-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-8">
            <ChapterMarker num={chapterNum('process')} title="The Process" />
            <RevealText as="h2" className="mt-8 text-h1">
              From first sketch <br className="hidden md:block" />
              to <em className="text-gold-ink">final seam.</em>
            </RevealText>
          </div>
        </div>

        <div className="grid-page mt-16 md:mt-24">
          {/* Sticky photograph stack (desktop) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[14vh] h-[72vh]">
              <div className="relative h-full overflow-hidden bg-linen">
                {processSteps.map((s, i) => (
                  <div
                    key={s.num}
                    className={cn(
                      'absolute inset-0 overflow-hidden transition-[clip-path] duration-[1200ms] ease-drape',
                      i === active ? 'z-10 [clip-path:inset(0_0_0_0)]' : i < active ? 'z-0 [clip-path:inset(0_0_0_0)]' : 'z-20 [clip-path:inset(100%_0_0_0)]',
                    )}
                  >
                    {/* Incoming photographs settle from a slow zoom as the veil lifts */}
                    <div
                      className={cn(
                        'absolute inset-0 transition-[scale] duration-[2400ms] ease-silk',
                        i > active ? 'scale-[1.14]' : 'scale-100',
                      )}
                    >
                      <Media slot={s.image} fill sizes="40vw" />
                    </div>
                  </div>
                ))}
              </div>
              <span
                aria-hidden
                className="absolute -right-5 top-0 translate-x-full font-serif text-[clamp(3.5rem,5vw,5.5rem)] leading-[0.8] text-gold-ink"
              >
                {processSteps[active].num}
              </span>
            </div>
          </div>

          {/* Steps with the thread */}
          <ol data-steps className="relative col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <span aria-hidden className="absolute bottom-0 left-[0.3rem] top-0 w-px bg-ink/12" />
            <span
              aria-hidden
              data-thread
              className="absolute bottom-0 left-[0.3rem] top-0 w-px origin-top bg-gold"
              style={{ transform: 'scaleY(1)' }}
            />
            {processSteps.map((s, i) => (
              <li key={s.num} data-step className="relative pb-20 pl-12 last:pb-0 md:pl-16 lg:min-h-[62vh] lg:pb-0">
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-0 top-3 h-[0.65rem] w-[0.65rem] rounded-full border transition-colors duration-500',
                    i <= active ? 'border-gold bg-gold' : 'border-ink/30 bg-ivory',
                  )}
                />
                <p className="label text-gold-ink">Step {s.num}</p>
                <RevealText as="h3" className="mt-4 text-h2">
                  {s.title}
                </RevealText>
                <p data-reveal className="mt-6 max-w-md text-lead text-stone">
                  {s.text}
                </p>
                <p className="label mt-6 text-stone">{s.note}</p>
                <div className="mt-8 w-[85%] md:w-1/2 lg:hidden">
                  <Media slot={s.image} reveal sizes="(min-width: 768px) 45vw, 80vw" />
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20 border-t border-ink/15 pt-8 md:mt-28">
          <div className="flex flex-wrap items-baseline gap-x-12 gap-y-4">
            <p className="label w-full text-stone md:w-auto">Typical timelines</p>
            <dl className="flex flex-wrap gap-x-12 gap-y-4">
              {timelines.map((t) => (
                <div key={t.label} className="flex items-baseline gap-3">
                  <dt className="label">{t.label}</dt>
                  <dd className="font-serif text-xl italic text-gold-ink">{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
