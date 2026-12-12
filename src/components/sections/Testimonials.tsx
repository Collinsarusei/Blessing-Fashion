import { business } from '../../config/business'
import { chapterNum } from '../../content/site'
import { useRef, useState } from 'react'
import { gsap, MQ, SplitText } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { testimonials } from '../../content/testimonials'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media } from '../ui/Media'
import { ArrowLeft, ArrowRight } from '../ui/Icons'

/**
 * 06 · In Their Words
 * One voice at a time, set large. Changes only when the visitor asks
 * (no autoplay), each quote rising line by line from its mask.
 */
export function Testimonials() {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const firstRun = useRef(true)
  const t = testimonials[index]
  const count = testimonials.length

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const quote = root.current!.querySelector<HTMLElement>('[data-quote]')!
        // First appearance waits for the scroll; later changes play immediately
        const scrollTrigger = firstRun.current ? { trigger: quote, start: 'top 85%', once: true } : undefined
        firstRun.current = false
        const split = SplitText.create(quote, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' })
        gsap
          .timeline({ scrollTrigger })
          .from(split.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
          .from('[data-quote-meta]', { autoAlpha: 0, y: 12, duration: 1, ease: 'expo.out' }, 0.3)
          .fromTo('[data-quote-progress]', { scaleX: index / count }, { scaleX: (index + 1) / count, duration: 1, ease: 'expo.out' }, 0)
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [index]},
  )

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count)

  return (
    <section ref={root} id="testimonials" data-theme="light" className="section-y relative z-10 overflow-hidden bg-linen">
      {/* Oversized quotation mark */}
      <span
        aria-hidden
        data-parallax="-9"
        className="pointer-events-none absolute -top-[0.18em] left-[4vw] select-none font-serif text-[clamp(16rem,40vw,38rem)] leading-none text-gold/15"
      >
        “
      </span>

      <div className="page relative grid-page gap-y-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-3">
          <ChapterMarker num={chapterNum('testimonials')} title="In Their Words" />
        </div>

        <figure className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-4" aria-live="polite">
          <blockquote key={index} data-quote className="text-quote font-serif italic">
            “{t.quote}”
          </blockquote>
          <figcaption data-quote-meta className="mt-10 flex items-center gap-5">
            {t.portrait && (
              <div className="w-16 shrink-0 overflow-hidden rounded-full md:w-20">
                <Media slot={t.portrait} ratio="1:1" sizes="80px" tag={false} />
              </div>
            )}
            <div>
              {(!t.name.startsWith('[') || business.showSetupHints) && <p className="font-serif text-xl">{t.name}</p>}
              <p className="label mt-1 text-stone">{t.occasion}</p>
            </div>
          </figcaption>
        </figure>

        <div className="col-span-4 flex items-center gap-6 md:col-span-8 lg:col-span-8 lg:col-start-4">
          <button onClick={() => go(-1)} aria-label="Previous testimonial" className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-ivory">
            <ArrowLeft size={16} />
          </button>
          <p className="label lining-nums tabular-nums" aria-hidden>
            {String(index + 1).padStart(2, '0')} <span className="text-stone">/ {String(count).padStart(2, '0')}</span>
          </p>
          <button onClick={() => go(1)} aria-label="Next testimonial" className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 transition-colors hover:bg-ink hover:text-ivory">
            <ArrowRight size={16} />
          </button>
          <span className="relative ml-2 h-px flex-1 bg-ink/15">
            <span
              data-quote-progress
              className="absolute inset-0 origin-left bg-gold"
              style={{ transform: `scaleX(${(index + 1) / count})` }}
            />
          </span>
        </div>
      </div>
    </section>
  )
}
