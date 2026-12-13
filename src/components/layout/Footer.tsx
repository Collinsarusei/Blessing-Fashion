import { useRef } from 'react'
import { cn } from '../../lib/cn'
import { gsap, MQ } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { chapters, site } from '../../content/site'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { business, directionsLink, socialLinks, telLink } from '../../config/business'
import { SetupHint } from '../ui/SetupHint'
import { useScroll } from '../../providers/SmoothScroll'
import { ArrowUpRight } from '../ui/Icons'
import { RevealText } from '../ui/RevealText'

/** Dark ending: details in columns, and a vast wordmark rising out of the bottom edge. */
export function Footer() {
  const root = useRef<HTMLElement>(null)
  const { scrollTo } = useScroll()

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-footer-mark]', {
          yPercent: 45,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const year = new Date().getFullYear()

  return (
    <footer ref={root} data-theme="dark" className="grain relative overflow-hidden bg-ink text-ivory">
      <div className="page border-t border-ivory/12 pt-16 md:pt-20">
        <div className="grid-page gap-y-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <RevealText as="p" className="max-w-xs font-serif text-h3 italic">
              Made by hand. Made for you.
            </RevealText>
          </div>

          {(business.address || business.showSetupHints) && (
            <div className="col-span-2 md:col-span-2 lg:col-span-2 lg:col-start-5">
              <p className="label mb-4 text-gold">Visit</p>
              {business.address ? (
                <address className="text-caption not-italic text-mist">
                  {business.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                  {directionsLink && (
                    <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="link-draw mt-3 inline-block text-ivory">
                      Directions
                    </a>
                  )}
                </address>
              ) : (
                <SetupHint>Address</SetupHint>
              )}
            </div>
          )}

          <div className={cn('col-span-2 md:col-span-2 lg:col-span-2', !business.address && !business.showSetupHints && 'lg:col-start-5')}>
            <p className="label mb-4 text-gold">Contact</p>
            <ul className="space-y-1 text-caption text-mist [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
              <li>
                <a className="link-draw text-ivory" href={whatsappLink(messages.general())} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
              {business.phone && telLink(business.phone) && (
                <li>
                  <a className="link-draw" href={telLink(business.phone)!}>
                    {business.phone}
                  </a>
                </li>
              )}
              {business.email && (
                <li>
                  <a className="link-draw break-all" href={`mailto:${business.email}`}>
                    {business.email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {(socialLinks.length > 0 || business.showSetupHints) && (
            <div className="col-span-2 md:col-span-2 lg:col-span-2">
              <p className="label mb-4 text-gold">Follow</p>
              {socialLinks.length === 0 && <SetupHint>Social profiles</SetupHint>}
              <ul className="space-y-1 text-caption [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
                {socialLinks.map((s) => (
                  <li key={s.id}>
                    <a className="link-draw inline-flex items-center gap-1 text-mist hover:text-ivory" href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label} <ArrowUpRight size={12} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="col-span-2 md:col-span-2 lg:col-span-2">
            <p className="label mb-4 text-gold">Chapters</p>
            <ul className="space-y-1 text-caption [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
              {chapters.filter((c) => ['services', 'collection', 'store', 'jewellery', 'book', 'contact'].includes(c.id)).map((c) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    className="link-draw inline-flex min-h-6 items-center text-mist hover:text-ivory"
                    onClick={(e) => {
                      e.preventDefault()
                      scrollTo(`#${c.id}`)
                    }}
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-ivory/12 py-6 text-[0.75rem] text-mist sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}
            {import.meta.env.VITE_DEMO === '1' && <span className="mt-1 block opacity-80">Design preview: sample photographs stand in until the studio's own are added.</span>}
          </p>
          <button className="label link-draw hit-area self-start text-ivory sm:self-auto" onClick={() => scrollTo(0)}>
            Back to top ↑
          </button>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none -mb-[0.2em] select-none overflow-hidden">
        <p
          data-footer-mark
          className="statement whitespace-nowrap text-center text-display uppercase leading-[0.75] tracking-[-0.01em] text-ivory/[0.07]"
        >
          {site.wordmark}
        </p>
      </div>
    </footer>
  )
}
