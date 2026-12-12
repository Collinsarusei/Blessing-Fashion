import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { headerTheme, overlayOpen, type Theme } from '../../lib/store'
import { cn } from '../../lib/cn'
import { site, navLinks } from '../../content/site'
import { useScroll } from '../../providers/SmoothScroll'
import { Monogram } from '../ui/Monogram'
import { MenuOverlay } from './MenuOverlay'

/**
 * Fixed header. Adapts ink/ivory to the chapter beneath it, hides while
 * scrolling down, returns on scroll up. Opens the curtain menu.
 */
export function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const theme = headerTheme.use()
  const menuButton = useRef<HTMLButtonElement>(null)
  const { scrollTo } = useScroll()

  useGSAP(() => {
    // Which chapter is under the header? Sections declare data-theme.
    // refreshPriority -1: computed after the pinned sections above them.
    gsap.utils.toArray<HTMLElement>('section[data-theme], footer[data-theme]').forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 40px',
        end: 'bottom 40px',
        refreshPriority: -1,
        onToggle: (self) => self.isActive && headerTheme.set(section.dataset.theme as Theme),
      })
    })
    // One trigger for the whole page; React only hears about actual changes
    let wasScrolled = false
    let wasHidden = false
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll()
        const isScrolled = y > 40
        if (isScrolled !== wasScrolled) setScrolled((wasScrolled = isScrolled))
        if (overlayOpen.get()) return
        const isHidden = self.direction === 1 && y > window.innerHeight * 0.5
        if (isHidden !== wasHidden) setHidden((wasHidden = isHidden))
      },
    })
  })

  const dark = open || theme === 'dark'

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[70] transition-[transform,background-color,color,border-color] duration-700 ease-silk',
          hidden && !open && '-translate-y-full',
          dark ? 'text-ivory' : 'text-ink',
          scrolled && !open ? (dark ? 'border-b border-ivory/10 bg-ink' : 'border-b border-ink/10 bg-ivory') : 'border-b border-transparent',
        )}
      >
        <div className="page flex h-header items-center justify-between">
          <a
            href="#top"
            className="flex items-center gap-3"
            onClick={(e) => {
              e.preventDefault()
              setOpen(false)
              scrollTo(0)
            }}
          >
            <Monogram size={38} />
            <span className="hidden flex-col sm:flex">
              <span className="font-serif text-[1.35rem] leading-none tracking-wide">{site.wordmark}</span>{' '}
              <span className="label mt-1 text-[0.5625rem] opacity-70">{site.descriptor}</span>
            </span>
            {/* Accessible name = the visible words (phones show only the monogram) */}
            <span className="sr-only sm:hidden">{site.name}</span>
            <span className="sr-only">, back to top</span>
          </a>

          {/* Plain-language links on desktop; the curtain menu holds the full chapter list */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    className="label link-draw hit-area"
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      scrollTo(`#${l.id}`)
                    }}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-8">
            <a
              href="#book"
              className="label link-draw hit-area hidden md:inline"
              onClick={(e) => {
                e.preventDefault()
                setOpen(false)
                scrollTo('#book')
              }}
            >
              Book a fitting
            </a>
            <button
              ref={menuButton}
              data-menu-focus
              className="label -mr-2 flex min-h-11 items-center gap-3 px-2"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="w-12 text-right">{open ? 'Close' : 'Menu'}</span>
              <span aria-hidden className="relative block h-3 w-7">
                <span
                  className={cn(
                    'absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ease-silk',
                    open && 'translate-y-1.5 rotate-[20deg]',
                  )}
                />
                <span
                  className={cn(
                    'absolute bottom-0 right-0 h-px bg-current transition-all duration-500 ease-silk',
                    open ? '-translate-y-1.5 -rotate-[20deg] w-full' : 'w-4',
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} returnFocus={menuButton} />
    </>
  )
}
