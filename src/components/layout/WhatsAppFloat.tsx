import { useState } from 'react'
import { ScrollTrigger, useGSAP } from '../../lib/gsap'
import { headerTheme, overlayOpen } from '../../lib/store'
import { cn } from '../../lib/cn'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { WhatsApp } from '../ui/Icons'
import { useScroll } from '../../providers/SmoothScroll'

/**
 * Persistent contact. Desktop: a floating WhatsApp button bottom-right.
 * Phones: a bottom bar with the two things people come to do: book an
 * appointment (the form) or chat on WhatsApp straight away. Appears after
 * the hero; steps aside once the Booking chapter (which has its own CTAs)
 * is on screen.
 */
export function WhatsAppFloat() {
  const [pastHero, setPastHero] = useState(false)
  const [atBooking, setAtBooking] = useState(false)
  const menuOpen = overlayOpen.use()
  const { scrollTo } = useScroll()
  const onDark = headerTheme.use() === 'dark'

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: '#story',
      start: 'top 70%',
      refreshPriority: -1,
      onEnter: () => setPastHero(true),
      onLeaveBack: () => setPastHero(false),
    })
    ScrollTrigger.create({
      trigger: '#book',
      start: 'top bottom',
      // Past the end of the page, so it never "leaves" at the very bottom
      end: () => `+=${document.documentElement.scrollHeight}`,
      invalidateOnRefresh: true,
      refreshPriority: -1,
      onToggle: (self) => setAtBooking(self.isActive),
    })
  })

  const visible = pastHero && !atBooking && !menuOpen
  const href = whatsappLink(messages.general())

  return (
    <div aria-hidden={!visible} inert={!visible}>
      {/* Desktop / tablet */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-source="float"
        aria-label="Chat with us on WhatsApp"
        className={cn(
          'group fixed bottom-6 right-[var(--page-margin)] z-40 hidden h-14 items-center overflow-hidden rounded-full shadow-[0_10px_30px_-12px_rgb(41_35_31/0.5)] transition-all duration-700 ease-silk sm:flex',
          onDark ? 'bg-ivory text-ink' : 'bg-ink text-ivory',
          visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
        )}
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center">
          <WhatsApp size={22} />
        </span>
        <span className="label max-w-0 overflow-hidden whitespace-nowrap transition-[max-width,padding] duration-700 ease-silk group-hover:max-w-52 group-hover:pr-6 group-focus-visible:max-w-52 group-focus-visible:pr-6">
          Chat on WhatsApp
        </span>
      </a>

      {/* Mobile bottom bar */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 flex gap-2 bg-ink px-[var(--page-margin)] pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-ivory shadow-[0_-12px_30px_-18px_rgb(41_35_31/0.6)] transition-transform duration-700 ease-silk sm:hidden',
          visible ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <a
          href="#book"
          data-source="mobile-bar-book"
          onClick={(e) => {
            e.preventDefault()
            scrollTo('#book')
          }}
          className="label flex min-h-12 flex-1 items-center justify-center border border-ivory/30"
        >
          Book an appointment
        </a>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-source="mobile-bar-whatsapp"
          aria-label="Chat with us on WhatsApp"
          className="label flex min-h-12 items-center gap-2 bg-gold px-5 text-ink"
        >
          <WhatsApp size={18} /> Chat
        </a>
      </div>
    </div>
  )
}
