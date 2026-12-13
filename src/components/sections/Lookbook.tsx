import { chapterNum } from '../../content/site'
import { business } from '../../config/business'
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { cn } from '../../lib/cn'
import { categoryLabel, composeSpreads, filters, isPlaceholder, items, placements, type PortfolioItem } from '../../lib/portfolio'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { cssRatio, getSlot } from '../../lib/media'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useScroll } from '../../providers/SmoothScroll'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media, PlaceholderTag } from '../ui/Media'
import { RevealText } from '../ui/RevealText'
import { Button } from '../ui/Button'
import { WhatsApp } from '../ui/Icons'
import type { ViewerItem } from './Lightbox'

// The viewer loads on first use, keeping it out of the initial bundle
const Lightbox = lazy(() => import('./Lightbox').then((m) => ({ default: m.Lightbox })))

/** Photographs per page before "Show more" */
const PAGE = 12

/** On phones the single column breathes: widths and alignment alternate */
const phoneRhythm = ['w-full', 'ml-auto w-[82%]', 'w-[88%]', 'ml-auto w-[74%]', 'w-full', 'w-[80%]']

const num = (i: number) => String(i + 1).padStart(2, '0')

/** The frame a photograph opens from in the viewer (and returns to) */
const frameAt = (i: number) => document.querySelector<HTMLElement>(`[data-look-frame="${i}"]`)

function toViewerItem(item: PortfolioItem): ViewerItem {
  const placeholder = isPlaceholder(item)
  const label = categoryLabel(item.category)
  return {
    id: item.photo,
    image: item.photo,
    kicker: label,
    title: item.title,
    description: item.description,
    details: item.details,
    placeholder,
    // A placeholder is not real work, so it invites an enquiry about the category instead
    cta: placeholder
      ? { label: `Enquire about ${label}`, href: whatsappLink(messages.service(label)), source: `lookbook-${item.category}` }
      : { label: 'Commission something similar', href: whatsappLink(messages.look(item.title)), source: `lookbook-${item.photo}` },
  }
}

/**
 * 04 · The Lookbook
 * An editorial portfolio: photographs composed into asymmetric magazine
 * spreads, filtered by category. All content comes from
 * src/content/portfolio.json.
 */
export function Lookbook() {
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const resetting = useRef(false)
  const measured = useRef(false)
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(PAGE)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const reduced = useReducedMotion()
  const { scrollTo } = useScroll()

  const list = useMemo(() => (filter === 'all' ? items : items.filter((i) => i.category === filter)), [filter])
  const visible = list.slice(0, shown)
  const spreads = useMemo(() => composeSpreads(visible), [visible])
  const viewerItems = useMemo(() => list.map(toViewerItem), [list])
  const active = filters.find((f) => f.id === filter) ?? filters[0]

  // Changing category: the current photographs step back, the new set unveils
  const { contextSafe } = useGSAP({ scope: root })
  const choose = contextSafe((id: string) => {
    if (id === filter) return
    const done = () => {
      resetting.current = true
      setFilter(id)
      setShown(PAGE)
    }
    const current = grid.current?.querySelectorAll('[data-look]')
    if (reduced || !current?.length) return done()
    // Kept under 0.5s so the new layout lands within the tap's input window (no layout-shift penalty)
    gsap.to(current, { autoAlpha: 0, y: 24, duration: 0.3, ease: 'power2.in', stagger: { amount: 0.12 }, onComplete: done })
    const bar = root.current?.querySelector<HTMLElement>('[data-filters]')
    if (bar && bar.getBoundingClientRect().top < 0) scrollTo(bar, { offset: -24 })
  })

  // Reveal photographs as they arrive (first view, after filtering, after "Show more").
  // Items already revealed are marked so they never animate twice.
  useLayoutEffect(() => {
    const el = grid.current
    if (!el) return
    const all = [...el.querySelectorAll<HTMLElement>('[data-look]')]
    if (resetting.current) {
      resetting.current = false
      all.forEach((n) => delete n.dataset.shown)
      gsap.set(all, { clearProps: 'opacity,visibility,transform' })
    }
    if (reduced) {
      if (measured.current) ScrollTrigger.refresh()
      measured.current = true
      return
    }
    const ctx = gsap.context(() => {
      const fresh = all.filter((n) => !n.dataset.shown)
      const parts = (els: Element[]) => ({
        frames: els.map((n) => n.querySelector('[data-look-frame]')),
        images: els.map((n) => n.querySelector('[data-look-frame] img')),
        captions: els.map((n) => n.querySelector('figcaption')),
      })
      const p = parts(fresh)
      gsap.set(p.frames, { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(p.images, { scale: 1.25 })
      gsap.set(p.captions, { autoAlpha: 0, y: 16 })
      ScrollTrigger.batch(fresh, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          const b = parts(batch)
          gsap.to(b.frames, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: 0.14 })
          gsap.to(b.images, { scale: 1, duration: 2, ease: 'expo.out', stagger: 0.14 })
          gsap.to(b.captions, {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.14,
            delay: 0.5,
            onComplete: () => batch.forEach((n) => ((n as HTMLElement).dataset.shown = '1')),
          })
        },
      })
    }, el)
    // The page got taller or shorter: everything below must re-measure (not needed on first render)
    if (measured.current) ScrollTrigger.refresh()
    measured.current = true
    return () => ctx.kill()
  }, [filter, shown, reduced])

  let index = -1

  return (
    <section ref={root} id="collection" data-theme="dark" data-window className="grain section-y relative bg-ink text-ivory">
      <div className="page relative">
        {/* Masthead */}
        <div className="grid-page items-end gap-y-8">
          <div className="col-span-4 md:col-span-5 lg:col-span-7">
            <ChapterMarker num={chapterNum('collection')} title="The Lookbook" dark />
            <RevealText as="h2" by="words" className="mt-8 text-h1">
              Selected <em className="text-gold">work.</em>
            </RevealText>
          </div>
          <p data-reveal className="col-span-4 max-w-md text-mist md:col-span-3 lg:col-span-4 lg:col-start-9">
            A record of garments made in the atelier, arranged by craft. Choose a category, and open any photograph to see it
            full size.
          </p>
        </div>

        {/* Category filters */}
        <div data-filters className="mt-14 border-y border-ivory/12 md:mt-20">
          <div
            role="group"
            aria-label="Filter the lookbook by category"
            className="no-scrollbar -mx-[var(--page-margin)] flex gap-7 overflow-x-auto overscroll-x-contain px-[var(--page-margin)] md:mx-0 md:flex-wrap md:gap-x-10 md:gap-y-2 md:px-0"
          >
            {filters.map((f) => {
              const on = f.id === filter
              return (
                <button
                  key={f.id}
                  aria-pressed={on}
                  onClick={() => choose(f.id)}
                  className={cn(
                    'group relative flex shrink-0 items-start gap-1.5 py-5 font-serif text-xl transition-colors duration-500 md:text-[1.6rem]',
                    on ? 'text-ivory' : 'text-ivory/45 hover:text-ivory',
                  )}
                >
                  {f.label}
                  <sup className="label lining-nums mt-1 text-[0.625rem] text-gold">{String(f.count).padStart(2, '0')}</sup>
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-700 ease-silk',
                      on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:opacity-40',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </div>
        <p aria-live="polite" className="mt-5 flex min-h-[3.75rem] flex-wrap items-start justify-between gap-x-8 gap-y-1 text-caption text-mist sm:min-h-0">
          <span className="serif-italic text-lg text-ivory/80">{active.description ?? 'The full lookbook, every category.'}</span>
          <span className="label lining-nums self-center">
            {String(list.length).padStart(2, '0')} {list.length === 1 ? 'photograph' : 'photographs'}
          </span>
        </p>

        {/* Editorial spreads */}
        <div ref={grid} className="mt-16 md:mt-24">
          {spreads.map((spread, si) => (
            <div key={si} className={cn('grid-page items-start gap-y-16', si > 0 && 'mt-20 md:mt-28 lg:mt-40')}>
              {spread.items.map((item, pi) => {
                index += 1
                const i = index
                const place = placements[spread.template][pi]
                const lead = place.lead
                return (
                  <figure key={item.photo} data-look className={cn('col-span-4 md:ml-0 md:w-auto', phoneRhythm[i % phoneRhythm.length], place.cls)}>
                    <button
                      className="look group block w-full text-left"
                      data-cursor="View"
                      onClick={() => setOpenIndex(i)}
                    >
                      <span className="sr-only">View full size: {item.title}</span>
                      <span
                        data-look-frame={i}
                        className="relative block overflow-hidden bg-charcoal"
                        style={{ aspectRatio: cssRatio(getSlot(item.photo).ratio) }}
                      >
                        <span className="look-frame absolute inset-0 block overflow-hidden">
                          <span className="absolute inset-0 block transition-[scale] duration-[1600ms] ease-silk hover-fine:group-hover:scale-[1.05] hover-fine:group-focus-visible:scale-[1.05]">
                            <Media
                              slot={item.photo}
                              fill
                              tag={false}
                              className="bg-charcoal"
                              sizes={lead ? '(min-width: 1024px) 58vw, 92vw' : '(min-width: 1024px) 32vw, 80vw'}
                            />
                          </span>
                        </span>
                        <PlaceholderTag slot={item.photo} />
                      </span>
                    </button>
                    <figcaption className="mt-5 grid grid-cols-[3.25rem_1fr] gap-x-2">
                      <span className="label lining-nums pt-1 text-gold">No. {num(i)}</span>
                      <div>
                        <p className="label text-mist">
                          {categoryLabel(item.category)}
                          {isPlaceholder(item) && business.showSetupHints && <span className="text-ivory/40"> · Placeholder</span>}
                        </p>
                        <h3 className={cn('mt-2 font-serif leading-tight', lead ? 'text-2xl md:text-[2rem]' : 'text-xl md:text-2xl')}>{item.title}</h3>
                        {lead && item.description && <p className="mt-3 line-clamp-3 max-w-md text-caption text-mist">{item.description}</p>}
                      </div>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          ))}
        </div>

        {list.length > shown && (
          <div className="mt-20 flex justify-center md:mt-28">
            <Button variant="on-dark" onClick={() => setShown((n) => n + PAGE)}>
              Show more <span className="lining-nums text-gold">· {String(list.length - shown).padStart(2, '0')}</span>
            </Button>
          </div>
        )}

        {/* Sign-off */}
        <div className="mt-24 flex flex-col items-start justify-between gap-8 border-t border-ivory/12 pt-10 md:mt-32 md:flex-row md:items-end">
          <p className="max-w-xl font-serif text-h3">
            Every piece begins with a <em className="text-gold">conversation.</em>
          </p>
          <Button href={whatsappLink(messages.general())} variant="on-dark" data-source="lookbook-end">
            <WhatsApp size={18} /> Start yours
          </Button>
        </div>
      </div>

      {openIndex !== null && (
        <Suspense fallback={null}>
          <Lightbox items={viewerItems} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} origin={frameAt} />
        </Suspense>
      )}
    </section>
  )
}
