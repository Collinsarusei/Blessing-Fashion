import { chapterNum } from '../../content/site'
import type { ReactNode } from 'react'
import { business, directionsLink, mapsLink, socialLinks, telLink } from '../../config/business'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { ChapterMarker } from '../ui/ChapterMarker'
import { RevealText } from '../ui/RevealText'
import { Media } from '../ui/Media'
import { SetupHint } from '../ui/SetupHint'
import { ArrowUpRight, WhatsApp } from '../ui/Icons'

/** One contact method as a large, tappable editorial row */
function Row({ label, value, href, external, hint, children }: { label: string; value?: string | null; href?: string | null; external?: boolean; hint?: string; children?: ReactNode }) {
  const body = (
    <>
      <span className="label w-24 shrink-0 text-gold-ink">{label}</span>
      <span className="min-w-0 flex-1 break-words font-serif text-[1.6rem] leading-tight md:text-[2rem]">{children ?? value}</span>
      <ArrowUpRight size={18} className="shrink-0 transition-transform duration-500 ease-silk group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  )
  if (href)
    return (
      <li className="border-b border-ink/15">
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex min-h-16 items-center gap-4 py-5 md:py-6">
          {body}
        </a>
      </li>
    )
  if (!hint || !business.showSetupHints) return null
  return (
    <li className="flex min-h-16 items-center gap-4 border-b border-ink/15 py-5">
      <span className="label w-24 shrink-0 text-gold-ink">{label}</span>
      <SetupHint>{hint}</SetupHint>
    </li>
  )
}

/**
 * 08 · Visit
 * Where to find the atelier and every way to get in touch. Only details set in
 * src/config/business.ts are shown; nothing here is assumed.
 */
export function Visit() {
  const { address, hours, visitNote, city, phone, email } = business
  const phoneHref = telLink(phone)
  // With setup hints off, a group with nothing to show is left out entirely
  const showStudio = !!address || business.showSetupHints
  const showHours = !!hours?.length || business.showSetupHints

  return (
    <section id="contact" data-theme="light" className="section-y relative overflow-hidden bg-ivory">
      <div className="page grid-page gap-y-16">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <ChapterMarker num={chapterNum('contact')} title="Visit" />
          <RevealText as="h2" className="mt-8 text-h1">
            Find the <em className="text-gold-ink">atelier.</em>
          </RevealText>

          {(showStudio || showHours) && (
            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
              {showStudio && (
                <div data-reveal>
                  <h3 className="label text-stone">Studio</h3>
                  {address ? (
                    <address className="mt-3 font-serif text-2xl not-italic leading-snug">
                      {address.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  ) : (
                    <p className="mt-3">
                      <SetupHint>Studio address</SetupHint>
                    </p>
                  )}
                  {visitNote && <p className="mt-3 text-caption text-stone">{visitNote}</p>}
                  {(mapsLink || directionsLink) && (
                    <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                      {mapsLink && (
                        <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="label link-draw inline-flex min-h-11 items-center gap-1.5">
                          Open in Maps <ArrowUpRight size={12} />
                        </a>
                      )}
                      {directionsLink && (
                        <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="label link-draw inline-flex min-h-11 items-center gap-1.5">
                          Get directions <ArrowUpRight size={12} />
                        </a>
                      )}
                    </p>
                  )}
                </div>
              )}
              {showHours && (
                <div data-reveal>
                  <h3 className="label text-stone">Opening hours</h3>
                  {hours?.length ? (
                    <dl className="mt-3 max-w-xs space-y-1.5">
                      {hours.map((h) => (
                        <div key={h.days} className="flex justify-between gap-6 border-b border-ink/10 pb-1.5">
                          <dt>{h.days}</dt>
                          <dd className="lining-nums text-stone">{h.time}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mt-3">
                      <SetupHint>Opening hours</SetupHint>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
          <div className="group mb-12 hidden md:block">
            <Media slot="booking-studio" ratio="16:9" reveal zoom sizes="(min-width: 1024px) 45vw, 90vw" />
            {city && <p className="label mt-3 text-stone">The atelier · {city}</p>}
          </div>

          <h3 className="label text-stone">Get in touch</h3>
          <ul className="mt-4 border-t border-ink/15">
            <Row label="WhatsApp" href={whatsappLink(messages.general())} external>
              <span className="inline-flex items-center gap-3">
                <WhatsApp size={22} className="text-gold-ink" /> {business.whatsapp ?? 'Chat with us'}
              </span>
            </Row>
            {!business.whatsapp && business.showSetupHints && (
              <li className="py-3">
                <SetupHint>WhatsApp Business number</SetupHint>
              </li>
            )}
            <Row label="Call" value={phone} href={phoneHref} hint="Phone number" />
            <Row label="Email" value={email} href={email ? `mailto:${email}` : null} hint="Email address" />
          </ul>

          {(socialLinks.length > 0 || business.showSetupHints) && (
            <>
              <h3 className="label mt-12 text-stone">Follow</h3>
              {socialLinks.length ? (
                <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
                  {socialLinks.map((s) => (
                    <li key={s.id}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-draw inline-flex min-h-11 items-center gap-1.5 font-serif text-2xl">
                        {s.label} <ArrowUpRight size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4">
                  <SetupHint>Social media profiles</SetupHint>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
