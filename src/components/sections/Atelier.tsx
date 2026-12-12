import { chapterNum } from '../../content/site'
import { useRef } from 'react'
import { gsap, MQ } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { business } from '../../config/business'
import { useScroll } from '../../providers/SmoothScroll'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media } from '../ui/Media'
import { RevealText } from '../ui/RevealText'
import { ArrowRight } from '../ui/Icons'

const strip = [
  { slot: 'detail-tape', w: 'w-[58vw] sm:w-[34vw] lg:w-[21vw]', y: 'mt-16' },
  { slot: 'detail-needle', w: 'w-[46vw] sm:w-[26vw] lg:w-[15vw]', y: 'mt-0' },
  { slot: 'detail-bolts', w: 'w-[72vw] sm:w-[44vw] lg:w-[30vw]', y: 'mt-28' },
  { slot: 'detail-beading', w: 'w-[52vw] sm:w-[30vw] lg:w-[18vw]', y: 'mt-6' },
  { slot: 'detail-scissors', w: 'w-[46vw] sm:w-[26vw] lg:w-[15vw]', y: 'mt-20' },
]

/**
 * 02 · The Atelier
 * The brand story told through layered photographs that move at different
 * depths, then a drifting strip of detail shots: the texture of the work.
 */
export function Atelier() {
  const root = useRef<HTMLElement>(null)
  const { scrollTo } = useScroll()

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('[data-depth]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: Number(el.dataset.depth) },
            {
              yPercent: -Number(el.dataset.depth),
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      })
      mm.add(MQ.desktop, () => {
        gsap.fromTo(
          '[data-strip]',
          { x: () => window.innerWidth * 0.08 },
          {
            x: () => -(root.current!.querySelector<HTMLElement>('[data-strip]')!.scrollWidth - window.innerWidth * 0.92),
            ease: 'none',
            scrollTrigger: { trigger: '[data-strip]', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="atelier" data-theme="light" className="section-y relative overflow-hidden bg-linen">
      {/* Background layer: a vast word drifting slower than everything in front of it */}
      <div
        aria-hidden
        data-parallax="-10"
        data-word="Atelier"
        className="pointer-events-none absolute -right-[3vw] top-[2vw] select-none whitespace-nowrap statement text-[26vw] leading-none text-ink/[0.035] before:content-[attr(data-word)]"
      />

      <div className="page grid-page relative items-center gap-y-16">
        {/* Layered composition */}
        <div className="relative col-span-4 md:col-span-8 lg:col-span-7">
          <div className="group -ml-[var(--page-margin)] w-[82%] md:w-[66%] lg:w-[72%]">
            <Media slot="atelier-table" reveal parallax={6} zoom sizes="(min-width: 1024px) 42vw, 80vw" />
            <p className="label mt-4 pl-[var(--page-margin)] text-stone">Fig. 02 — The cutting table</p>
          </div>
          <div data-depth="14" className="absolute -bottom-[12%] right-0 w-[48%] md:w-[40%] lg:w-[44%]">
            <div className="bg-linen p-2 md:p-3">
              <Media slot="atelier-pinning" reveal sizes="(min-width: 1024px) 24vw, 45vw" />
            </div>
          </div>
          <div data-depth="34" className="absolute right-[6%] top-[6%] w-[24%] md:w-[20%] lg:w-[22%]">
            <Media slot="atelier-chalk" reveal sizes="15vw" tag={false} />
          </div>
        </div>

        {/* Story */}
        <div className="col-span-4 mt-16 md:col-span-6 md:col-start-2 lg:col-span-4 lg:col-start-9 lg:mt-0">
          <ChapterMarker num={chapterNum('atelier')} title="The Atelier" />
          <RevealText as="h2" className="mt-8 text-h2">
            The hands behind <em className="text-gold-ink">every</em> hem.
          </RevealText>
          <div className="mt-8 space-y-5 text-stone">
            <p data-reveal>
              {/* PLACEHOLDER: replace with the founder's real story */}
              The atelier{business.city ? ` in ${business.city}` : ''} is a small, quiet room of cutting tables, dress forms and bolts of cloth. Every
              garment passes through the same hands from first sketch to final press, and every client is known by name.
            </p>
            <p data-reveal>
              We make fewer pieces so that each one can be exactly right: cut to your pattern, fitted on your body, and finished
              with the patience that good cloth deserves.
            </p>
          </div>
          <a
            data-reveal
            href="#process"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#process')
            }}
            className="label link-draw hit-area mt-10 inline-flex items-center gap-3"
          >
            See how a garment is made <ArrowRight size={16} />
          </a>
        </div>
      </div>

      {/* The texture of the work */}
      <div className="mt-28 md:mt-40">
        <div className="page mb-6 flex items-baseline justify-between">
          <p className="label text-stone">The texture of the work</p>
          <p className="label text-stone sm:hidden">Swipe →</p>
        </div>
        <div tabIndex={0} role="region" aria-label="The texture of the work, detail photographs" className="no-scrollbar overflow-x-auto overscroll-x-contain motion-desk:overflow-visible">
          <ul data-strip className="flex w-max items-start gap-[var(--gutter)] px-[var(--page-margin)]">
            {strip.map((item) => (
              <li key={item.slot} data-reveal-img className={`group ${item.w} ${item.y} shrink-0`}>
                <Media slot={item.slot} zoom sizes="(min-width: 1024px) 25vw, 60vw" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
