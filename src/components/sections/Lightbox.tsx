import { business } from '../../config/business'
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { gsap, useGSAP } from '../../lib/gsap'
import { overlayOpen } from '../../lib/store'
import { cn } from '../../lib/cn'
import { useScroll } from '../../providers/SmoothScroll'
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery'
import { Media } from '../ui/Media'
import { Button } from '../ui/Button'
import { ArrowLeft, ArrowRight, Close, Plus, WhatsApp } from '../ui/Icons'

/** What the viewer shows for one photograph; any gallery can supply these */
export type ViewerItem = {
  id: string
  /** Media slot / photo id */
  image: string
  /** Small line above the title, e.g. the category */
  kicker: string
  title: string
  description?: string
  details?: Record<string, string>
  /** Still a temporary placeholder image */
  placeholder?: boolean
  cta?: { label: string; href: string; source?: string }
}

type Props = {
  items: ViewerItem[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  /** The on-page frame a look opens from / returns to (FLIP) */
  origin?: (i: number) => HTMLElement | null
}

const ZOOM = 2

const onScreen = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth

/** Transform that places `el` exactly over `from` (FLIP) */
function fit(el: HTMLElement, from: DOMRect) {
  const to = el.getBoundingClientRect()
  return { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: '0 0' }
}

/**
 * Full-screen image viewer. The photograph travels out of its card and back
 * again; arrows, swipe, a tick index and keyboard navigate; on desktop a
 * click (or the Detail button) zooms into the cloth and the pointer pans.
 */
export function Lightbox({ items, index, onIndex, onClose, origin }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const shownIndex = useRef(index)
  const pan = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null)
  const closing = useRef(false)
  /** The on-page card currently hidden because its photograph is "in" the viewer */
  const hiddenCard = useRef<HTMLElement | null>(null)
  const hideCard = (el: HTMLElement | null) => {
    if (hiddenCard.current && hiddenCard.current !== el) hiddenCard.current.style.opacity = ''
    hiddenCard.current = el
    if (el) el.style.opacity = '0'
  }
  const [zoomed, setZoomed] = useState(false)
  const { lock, unlock } = useScroll()
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const item = items[index]
  const count = items.length
  const num = (i: number) => String(i + 1).padStart(2, '0')

  useEffect(() => {
    returnTo.current = document.activeElement as HTMLElement
    lock()
    overlayOpen.set(true)
    closeBtn.current?.focus({ preventScroll: true })
    return () => {
      unlock()
      overlayOpen.set(false)
      returnTo.current?.focus({ preventScroll: true })
    }
  }, [lock, unlock])

  // Opening: the photograph flies out of its card while the room darkens
  const { contextSafe } = useGSAP(
    () => {
      if (reduced) return
      const image = root.current!.querySelector<HTMLElement>('[data-lb-image]')!
      const source = origin?.(index)
      const from = source?.getBoundingClientRect()
      const tl = gsap.timeline()
      tl.fromTo('[data-lb-bg]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, ease: 'power2.out' }, 0)
      if (source && from && onScreen(from)) {
        hideCard(source)
        tl.from(image, { ...fit(image, from), duration: 1.15, ease: 'expo.inOut' }, 0)
      } else {
        tl.fromTo(image, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0.1)
      }
      tl.fromTo('[data-lb-ui], [data-lb-text]', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, 0.5)
      return () => {
        if (!closing.current) hideCard(null)
      }
    },
    { scope: root },
  )

  // Changing look: the new photograph unveils, text rises
  useGSAP(
    () => {
      if (shownIndex.current === index) return
      shownIndex.current = index
      hideCard(null) // the card we flew out of is no longer the one on show
      if (reduced) return
      gsap.fromTo('[data-lb-image]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' })
      gsap.fromTo('[data-lb-text]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.3 })
    },
    { scope: root, dependencies: [index] },
  )

  // Closing: the photograph returns to its card (if it is on screen)
  const close = useCallback(
    contextSafe(() => {
      if (closing.current) return
      closing.current = true
      const image = root.current?.querySelector<HTMLElement>('[data-lb-image]')
      const source = origin?.(index)
      const to = source?.getBoundingClientRect()
      if (reduced || !image) {
        hideCard(null)
        return onClose()
      }
      const inner = image.querySelector('[data-media-inner]')
      const tl = gsap.timeline({
        onComplete: () => {
          hideCard(null)
          onClose()
        },
      })
      tl.to(inner, { scale: 1, x: 0, y: 0, duration: 0.3 }, 0)
      tl.to('[data-lb-ui], [data-lb-text]', { autoAlpha: 0, duration: 0.35 }, 0)
      if (source && to && onScreen(to)) {
        hideCard(source)
        tl.to(image, { ...fit(image, to), duration: 0.95, ease: 'expo.inOut' }, 0.1)
      } else {
        tl.to(image, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, 0)
      }
      tl.to('[data-lb-bg]', { autoAlpha: 0, duration: 0.6, ease: 'power2.inOut' }, 0.4)
    }),
    [index, onClose, origin, reduced],
  )

  const go = useCallback(
    (i: number) => {
      setZoomed(false)
      pan.current = null
      onIndex((i + count) % count)
    },
    [count, onIndex],
  )
  const prev = useCallback(() => go(index - 1), [go, index])
  const next = useCallback(() => go(index + 1), [go, index])

  // Detail zoom (fine pointers): scale the photograph inside its frame and
  // pan it with the pointer.
  const innerEl = () => root.current?.querySelector<HTMLElement>('[data-lb-image] [data-media-inner]') ?? null
  const toggleZoom = contextSafe(() => {
    const inner = innerEl()
    if (!inner) return
    const on = !zoomed
    setZoomed(on)
    const duration = reduced ? 0 : 0.9
    if (on) {
      gsap.to(inner, { scale: ZOOM, duration, ease: 'expo.out' })
      pan.current = {
        x: gsap.quickTo(inner, 'x', { duration: reduced ? 0 : 0.7, ease: 'power3.out' }),
        y: gsap.quickTo(inner, 'y', { duration: reduced ? 0 : 0.7, ease: 'power3.out' }),
      }
    } else {
      pan.current = null
      gsap.to(inner, { scale: 1, x: 0, y: 0, duration, ease: 'expo.out' })
    }
  })
  const onPan = (e: ReactPointerEvent<HTMLElement>) => {
    if (!pan.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    pan.current.x(-px * r.width * (ZOOM - 1))
    pan.current.y(-py * r.height * (ZOOM - 1))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Tab' && root.current) {
        const items = [...root.current.querySelectorAll<HTMLElement>('a[href], button')].filter((el) => el.offsetParent !== null)
        const i = items.indexOf(document.activeElement as HTMLElement)
        const n = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length
        e.preventDefault()
        items[n]?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close, prev, next])

  // Touch swipe between photographs
  const touchX = useRef<number | null>(null)

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}, ${index + 1} of ${count}`}
      data-theme="dark"
      data-lenis-prevent
      className="fixed inset-0 z-[75] overflow-y-auto overscroll-contain text-ivory"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 60) (dx < 0 ? next : prev)()
        touchX.current = null
      }}
    >
      <div data-lb-bg aria-hidden className="grain fixed inset-0 bg-ink" />

      <div className="page relative flex min-h-full flex-col py-5 lg:py-8">
        <div data-lb-ui className="flex items-center justify-between">
          <p className="label lining-nums text-gold">
            No. {num(index)} <span className="text-mist">/ {String(count).padStart(2, '0')}</span>
          </p>
          <button ref={closeBtn} onClick={close} className="label -mr-2 flex min-h-11 items-center gap-3 px-2">
            Close <Close size={16} />
          </button>
        </div>

        <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-12 lg:gap-x-[var(--gutter)] lg:py-6">
          <div className="lg:col-span-7 lg:flex lg:h-[74vh] lg:justify-center">
            <div
              data-lb-image
              key={item.id}
              className={cn('relative mx-auto w-full max-w-md lg:h-full lg:w-auto lg:max-w-none', fine && (zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'))}
              onClick={fine ? toggleZoom : undefined}
              onPointerMove={onPan}
            >
              <Media slot={item.image} className="lg:h-full lg:w-auto" sizes="(min-width: 1024px) 60vw, 90vw" priority />
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleZoom()
                }}
                aria-pressed={zoomed}
                className="label absolute bottom-3 right-3 hidden min-h-11 items-center gap-2 bg-ink/70 px-3 text-ivory hover-fine:flex"
              >
                <Plus size={14} className={cn('transition-transform duration-500', zoomed && 'rotate-45')} />
                {zoomed ? 'Close detail' : 'Detail'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p data-lb-text className="label flex flex-wrap items-center gap-3 text-mist">
              {item.kicker}
              {item.placeholder && business.showSetupHints && <span className="border border-ivory/25 px-2 py-0.5 text-[0.625rem]">Placeholder image</span>}
            </p>
            <h2 data-lb-text className="mt-5 text-h2">
              {item.title}
            </h2>
            {item.description && (
              <p data-lb-text className="mt-6 text-lead text-mist">
                {item.description}
              </p>
            )}
            {item.details && Object.keys(item.details).length > 0 && (
              <dl data-lb-text className="mt-8 grid gap-4 border-t border-ivory/15 pt-5 sm:grid-cols-2">
                {Object.entries(item.details).map(([k, v]) => (
                  <div key={k}>
                    <dt className="label text-gold">{k}</dt>
                    <dd className="mt-2 font-serif text-xl italic">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {item.cta && (
              <div data-lb-text className="mt-10">
                <Button href={item.cta.href} variant="on-dark" data-source={item.cta.source}>
                  <WhatsApp size={18} /> {item.cta.label}
                </Button>
              </div>
            )}
          </div>
        </div>

        <div data-lb-ui className="flex items-center justify-between gap-4 border-t border-ivory/15 pt-3">
          <button onClick={prev} aria-label="Previous photograph" className="label flex min-h-11 min-w-11 items-center gap-3">
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Previous</span>
          </button>
          {/* Tick index (Measure motif): one mark per photograph, when there is room */}
          <div role="group" aria-label="All photographs" className={cn('hidden items-end sm:flex', count > 24 && 'sm:hidden')}>
            {items.map((l, i) => (
              <button
                key={l.id}
                onClick={() => go(i)}
                aria-label={`${num(i)}: ${l.title}`}
                aria-current={i === index ? 'true' : undefined}
                className="group/tick flex h-11 w-6 items-end justify-center"
              >
                <span
                  className={cn(
                    'block w-px transition-[height,background-color,opacity] duration-500 ease-silk',
                    i === index ? 'h-7 bg-gold' : 'h-3 bg-ivory opacity-40 group-hover/tick:h-5 group-hover/tick:opacity-100',
                  )}
                />
              </button>
            ))}
          </div>
          <button onClick={next} aria-label="Next photograph" className="label flex min-h-11 min-w-11 items-center justify-end gap-3">
            <span className="hidden sm:inline">Next</span> <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
