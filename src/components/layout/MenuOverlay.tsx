import { useEffect, useRef, useState, type RefObject } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { overlayOpen } from '../../lib/store'
import { cn } from '../../lib/cn'
import { chapters } from '../../content/site'
import { whatsappLink, messages } from '../../lib/whatsapp'
import { business, socialLinks } from '../../config/business'
import { useScroll } from '../../providers/SmoothScroll'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { Media } from '../ui/Media'

/** Image shown beside each menu item on desktop: its own slot (menu-<chapter>), so no photograph repeats from the page */
const previews: Record<string, string> = Object.fromEntries(chapters.map((c) => [c.id, `menu-${c.id}`]))

type Props = { open: boolean; onClose: () => void; returnFocus: RefObject<HTMLButtonElement | null> }

/**
 * Curtain menu: two panels drop like drapes, chapter titles rise from masks,
 * a matching photograph opens beside the hovered item (desktop).
 */
export function MenuOverlay({ open, onClose, returnFocus }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const wasOpen = useRef(false)
  const [active, setActive] = useState(0)
  const { scrollTo, lock, unlock } = useScroll()
  const reduced = useReducedMotion()

  // The curtain timeline is built on first open, not on page load: setting up
  // its starting state reads and writes styles on every menu element, which
  // cost ~350ms of main-thread time on a throttled phone during first render.
  const { contextSafe } = useGSAP({ scope: root })
  const build = contextSafe(() =>
    gsap
      .timeline({
        paused: true,
        onReverseComplete: () => {
          gsap.set(root.current, { visibility: 'hidden' })
        },
      })
      .fromTo('[data-curtain]', { yPercent: -100 }, { yPercent: 0, duration: 0.95, ease: 'power3.inOut', stagger: 0.09 })
      .fromTo('[data-menu-link]', { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.055 }, '-=0.4')
      .fromTo('[data-menu-fade]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, '<0.15'),
  )

  useEffect(() => {
    if (open) {
      const timeline = (tl.current ??= build())
      wasOpen.current = true
      lock()
      overlayOpen.set(true)
      // Visible now (not on the timeline's first tick) so focus can move into the menu
      gsap.set(root.current, { visibility: 'visible' })
      if (reduced) timeline.progress(1)
      else timeline.timeScale(1).play()
      root.current?.querySelector<HTMLElement>('[data-menu-link]')?.focus({ preventScroll: true })
    } else if (wasOpen.current) {
      const timeline = tl.current!
      wasOpen.current = false
      unlock()
      overlayOpen.set(false)
      if (reduced) {
        timeline.progress(0)
        gsap.set(root.current, { visibility: 'hidden' })
      } else timeline.timeScale(1.7).reverse()
      returnFocus.current?.focus({ preventScroll: true })
    }
  }, [open, reduced, lock, unlock, returnFocus])

  // Esc closes; Tab stays inside the menu (plus the header's close button)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !root.current) return
      const items = [
        returnFocus.current,
        ...root.current.querySelectorAll<HTMLElement>('a[href], button'),
      ].filter(Boolean) as HTMLElement[]
      const i = items.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1
      e.preventDefault()
      items[next]?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose, returnFocus])

  const go = (id: string) => {
    onClose()
    requestAnimationFrame(() => scrollTo(`#${id}`))
  }

  return (
    <div
      ref={root}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      data-theme="dark"
      className="invisible fixed inset-0 z-[60] text-ivory"
    >
      <div data-curtain className="absolute inset-y-0 left-0 w-full bg-ink lg:w-[62%]" />
      <div data-curtain className="absolute inset-y-0 right-0 hidden w-[38%] overflow-hidden bg-charcoal lg:block">
        {chapters.map((c, i) => (
          <div
            key={c.id}
            className={cn(
              'absolute inset-0 transition-[clip-path] duration-[1100ms] ease-drape',
              i === active ? 'z-10 [clip-path:inset(0_0_0_0)]' : 'z-0 [clip-path:inset(0_0_100%_0)]',
            )}
          >
            <Media slot={previews[c.id]} fill sizes="38vw" tag={i === active} />
          </div>
        ))}
        {/* Keeps the header's ivory controls legible over light photographs */}
        <div aria-hidden className="absolute inset-x-0 top-0 z-20 h-36 bg-[linear-gradient(to_bottom,rgb(41_35_31/0.6),transparent)]" />
        <span data-menu-fade className="label absolute bottom-8 right-8 z-20 text-ivory">
          {chapters[active].num} / {String(chapters.length).padStart(2, '0')}
        </span>
      </div>

      <div data-lenis-prevent className="page relative flex h-full flex-col justify-between overflow-y-auto overscroll-contain pb-8 pt-28 lg:ml-0 lg:w-[62%] lg:max-w-none lg:pr-16">
        <nav aria-label="Chapters" className="my-auto">
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id} className="overflow-hidden">
                <a
                  data-menu-link
                  href={`#${c.id}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={(e) => {
                    e.preventDefault()
                    go(c.id)
                  }}
                  className="group flex items-baseline gap-5 py-1 md:gap-8"
                >
                  <span className="label w-6 text-gold">{c.num}</span>
                  <span
                    className={cn(
                      'font-serif text-[clamp(2.1rem,min(6.4vw,7vh),5.75rem)] leading-[1.02] transition-[transform,color] duration-700 ease-silk',
                      'group-hover:translate-x-3 group-hover:italic group-focus-visible:translate-x-3',
                      i === active ? 'text-ivory' : 'text-ivory/45 lg:text-ivory/40',
                    )}
                  >
                    {c.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid gap-6 border-t border-ivory/15 pt-6 text-caption text-mist sm:grid-cols-3">
          <div data-menu-fade>
            <p className="label mb-2 text-gold">Book</p>
            <a className="link-draw text-ivory" href={whatsappLink(messages.general())} target="_blank" rel="noopener noreferrer">
              WhatsApp{business.whatsapp ? ` ${business.whatsapp}` : ''}
            </a>
          </div>
          {business.address && (
            <div data-menu-fade>
              <p className="label mb-2 text-gold">Visit</p>
              <p>{business.address.join(', ')}</p>
            </div>
          )}
          {socialLinks.length > 0 && (
            <div data-menu-fade>
              <p className="label mb-2 text-gold">Follow</p>
              <p className="flex flex-wrap gap-x-4">
                {socialLinks.slice(0, 3).map((s) => (
                  <a key={s.id} className="link-draw" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                ))}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
