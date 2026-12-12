import { chapterNum } from '../../content/site'
import { useRef, useState } from 'react'
import { gsap, MQ } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { cn } from '../../lib/cn'
import { services } from '../../content/services'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { enquiryPrefill } from '../../lib/enquiry'
import { useScroll } from '../../providers/SmoothScroll'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media } from '../ui/Media'
import { RevealText } from '../ui/RevealText'
import { ArrowUpRight, Plus } from '../ui/Icons'

/**
 * 03 · The Offering
 * Not cards: a typographic index. On desktop a photograph for the hovered
 * service follows the pointer, unveiled each time, but only over the left
 * half (number and name): over the summary and buttons it folds away so
 * nothing covers what can be clicked. Every row opens to show
 * details and a WhatsApp enquiry prefilled with that service.
 */
export function Offering() {
  const root = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  /** Pointer is over the left (name) side of the list, where the photograph may show */
  const [inZone, setInZone] = useState(false)
  const showing = inZone ? hovered : null
  const [open, setOpen] = useState<number | null>(null)
  const { scrollTo } = useScroll()
  const book = (service: string) => {
    enquiryPrefill.set({ service, at: Date.now() })
    scrollTo('#book')
  }

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.fine, () => {
        const list = root.current!.querySelector<HTMLElement>('[data-service-list]')!
        const lens = root.current!.querySelector<HTMLElement>('[data-lens]')!
        const xTo = gsap.quickTo(lens, 'x', { duration: 0.7, ease: 'power3.out' })
        const yTo = gsap.quickTo(lens, 'y', { duration: 0.7, ease: 'power3.out' })
        const move = (e: PointerEvent) => {
          const r = list.getBoundingClientRect()
          // The zone ends where the summary column begins (or halfway, if it is hidden)
          const summary = list.querySelector<HTMLElement>('[data-summary]')
          const edge = summary && summary.offsetParent ? summary.getBoundingClientRect().left - r.left - 24 : r.width / 2
          setInZone(e.clientX - r.left < edge)
          xTo(e.clientX - r.left)
          yTo(e.clientY - r.top)
        }
        list.addEventListener('pointermove', move)
        return () => list.removeEventListener('pointermove', move)
      })
      mm.add(MQ.motion, () => {
        gsap.from('[data-service-row]', {
          yPercent: 40,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.07,
          scrollTrigger: { trigger: '[data-service-list]', start: 'top 80%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="services" data-theme="light" className="section-y relative bg-ivory">
      <div className="page">
        <div className="grid-page items-end gap-y-8">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <ChapterMarker num={chapterNum('services')} title="The Offering" />
            <RevealText as="h2" by="words" className="mt-8 text-h1">
              Seven ways to be <em className="text-gold-ink">dressed well.</em>
            </RevealText>
          </div>
          <p data-reveal className="col-span-4 text-lead text-stone md:col-span-5 lg:col-span-4 lg:col-start-9">
            Each begins the same way: with a conversation about you. Choose a starting point, or simply tell us about your
            occasion.
          </p>
        </div>

        <div data-service-list className="relative mt-16 md:mt-24" onPointerLeave={() => setHovered(null)}>
          {/* Floating lens (desktop, fine pointer) */}
          <div
            data-lens
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-10 hidden hover-fine:block"
          >
            <div className="relative -ml-[9vw] -mt-[14vw] aspect-[3/4] w-[18vw] max-w-[20rem]">
              {services.map((s, i) => (
                <div
                  key={s.id}
                  className={cn(
                    'absolute inset-0 transition-[clip-path] duration-[900ms] ease-drape',
                    showing === i ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(100%_0_0_0)]',
                  )}
                >
                  <Media slot={s.image} fill sizes="22vw" />
                </div>
              ))}
            </div>
          </div>

          <ul className="border-t border-ink/15">
            {services.map((s, i) => {
              const isOpen = open === i
              const dimmed = showing !== null && showing !== i && !isOpen
              return (
                <li
                  key={s.id}
                  data-service-row
                  className="border-b border-ink/15"
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(i)}
                >
                  <h3>
                    <button
                      className={cn(
                        'group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-7 text-left transition-opacity duration-500 md:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:py-9',
                        dimmed && 'opacity-35',
                      )}
                      aria-expanded={isOpen}
                      aria-controls={`service-${s.id}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      <span className="label text-gold-ink">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-serif text-h3 transition-transform duration-700 ease-silk group-hover:translate-x-3 md:text-[clamp(1.75rem,3.4vw,3.25rem)]">
                        {s.name}
                      </span>
                      <span data-summary className="hidden font-sans text-stone md:block">{s.summary}</span>
                      <span
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 transition-transform duration-500 ease-silk',
                          isOpen && 'rotate-45',
                        )}
                        aria-hidden
                      >
                        <Plus size={16} />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`service-${s.id}`}
                    role="region"
                    aria-label={s.name}
                    className={cn(
                      'grid transition-[grid-template-rows] duration-700 ease-silk',
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                    )}
                  >
                    <div className="overflow-hidden" inert={!isOpen}>
                      <div className="grid gap-8 pb-10 md:grid-cols-[4rem_1fr_1fr] md:gap-x-4 lg:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,0.6fr)_minmax(0,0.6fr)]">
                        <div className="hidden md:block" />
                        <div className="md:hidden">
                          <Media slot={s.image} ratio="4:5" sizes="90vw" />
                        </div>
                        <p className="max-w-xl text-stone">{s.details}</p>
                        <ul className="space-y-2 text-caption">
                          {s.includes.map((x) => (
                            <li key={x} className="flex gap-3">
                              <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-gold" />
                              {x}
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-col gap-5 md:col-start-2 lg:col-start-auto">
                          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
                            <div>
                              <dt className="label text-stone">{s.timelineLabel ?? 'Timeline'}</dt>
                              <dd className="mt-1 font-serif text-xl">{s.timeline}</dd>
                            </div>
                            <div>
                              <dt className="label text-stone">Investment</dt>
                              <dd className="mt-1 font-serif text-xl">{s.price}</dd>
                            </div>
                          </dl>
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <button type="button" onClick={() => book(s.name)} data-source={`service-book-${s.id}`} className="btn">
                              {s.cta ?? 'Book this service'}
                            </button>
                            <a
                              href={whatsappLink(messages.service(s.name))}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-source={`service-${s.id}`}
                              className="label link-draw inline-flex min-h-11 items-center gap-2"
                            >
                              Ask on WhatsApp <ArrowUpRight size={14} />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
