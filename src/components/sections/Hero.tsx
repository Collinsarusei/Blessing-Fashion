import { useEffect, useRef, useState } from 'react'
import { gsap, MQ, pinType, SplitText, useGSAP } from '../../lib/gsap'
import { headerTheme, introDone } from '../../lib/store'
import { site } from '../../content/site'
import { heroHold, heroSizes, heroSlides } from '../../content/hero'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { useScroll } from '../../providers/SmoothScroll'
import { Media } from '../ui/Media'
import { placeholderSrc } from '../../lib/media'
import { business } from '../../config/business'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { cn } from '../../lib/cn'
import { WhatsApp } from '../ui/Icons'

const count = heroSlides.length
const pad = (n: number) => String(n).padStart(2, '0')

/** Where the full-bleed image settles: a 4:5 editorial frame, right of centre */
function frameInset() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const h = vh * 0.68
  const w = h * 0.8
  const top = vh * 0.17
  const left = vw * 0.58 - w / 2
  return `inset(${top}px ${vw - left - w}px ${vh - top - h}px ${left}px)`
}

/**
 * 00 · The First Look
 * A full-bleed slideshow of everything the house makes and sells (bridal,
 * African fashion, menswear, bridal party, jewellery, evening). The coming
 * looks wait as an "up next" deck of cards; at each change the first card
 * grows into the full picture while the old one drifts left, blurs and sinks
 * away, and the deck moves up. The wordmark rises
 * letter by letter over it. On desktop the hero pins and the picture insets
 * into a framed editorial photograph as the page turns ivory.
 * Slides: src/content/hero.ts.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const intro = introDone.use()
  const reduced = useReducedMotion()
  const { scrollTo } = useScroll()

  const [active, setActive] = useState(0)
  // null = the visitor hasn't chosen: it plays unless they prefer reduced motion
  const [paused, setPaused] = useState<boolean | null>(null)
  const [inView, setInView] = useState(true)
  const isPaused = paused ?? reduced
  const playing = intro && inView && !isPaused
  const shown = useRef(0)
  const slideTl = useRef<gsap.core.Timeline | null>(null)
  const timer = useRef<gsap.core.Tween | null>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  // Where the next slide grows from: the card that announced it
  const startRect = useRef<DOMRect | null>(null)

  const go = (to: number) => {
    if (to === active) return
    const card = root.current?.querySelector<HTMLElement>(`[data-deck-card="${to}"]`)
    startRect.current = card && card.offsetParent && Number(getComputedStyle(card).opacity) > 0.5 ? card.getBoundingClientRect() : null
    setActive(to)
  }

  // Hidden starting state (motion only), so nothing flashes before the intro
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const word = SplitText.create('[data-hero-word]', { type: 'chars', mask: 'chars', charsClass: 'split-char', aria: 'none' })
        const tagline = SplitText.create('[data-hero-tagline]', { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'none' })
        gsap.set(word.chars, { yPercent: 112 })
        gsap.set([tagline.lines, '[data-hero-line]'], { yPercent: 110 })
        gsap.set(['[data-hero-cue]', '[data-hero-cta]', '[data-hero-slides-nav]'], { autoAlpha: 0, y: 18 })
        gsap.set('[data-hero-zoom]', { scale: 1.16 })
        return () => {
          word.revert()
          tagline.revert()
        }
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // Intro: plays as the preloader veil lifts
  useGSAP(
    () => {
      if (!intro) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        // A slow settle of the photograph, the wordmark rising letter by letter,
        // then the smaller lines in reading order, each from its own mask.
        gsap
          .timeline()
          .to('[data-hero-zoom]', { scale: 1, duration: 3.4, ease: 'power2.out' }, 0)
          .to('[data-hero-word] .split-char', { yPercent: 0, duration: 1.6, ease: 'expo.out', stagger: 0.06 }, 0.2)
          .to('[data-hero-line]', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1 }, 0.75)
          .to('[data-hero-tagline] .split-line', { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12 }, 0.95)
          .to(['[data-hero-slides-nav]', '[data-hero-cta]'], { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 1.1)
          .to('[data-hero-cue]', { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out' }, 1.3)
      })
      // The other slides' photographs load once the first look is on screen
      root.current!.querySelectorAll<HTMLImageElement>('[data-hero-slide] img[loading="lazy"]').forEach((img) => (img.loading = 'eager'))
      return () => mm.revert()
    },
    { scope: root, dependencies: [intro] },
  )

  // Scroll beat
  useGSAP(
    () => {
      const section = root.current!
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const setTheme = (progress: number, isActive: boolean) => {
          const theme = progress > 0.5 ? 'light' : 'dark'
          section.dataset.theme = theme
          if (isActive) headerTheme.set(theme)
        }
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=120%',
              pin: true,
              pinType: pinType(),
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => setTheme(self.progress, self.isActive),
            },
          })
          .fromTo('[data-hero-frame]', { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: frameInset, duration: 1 }, 0)
          .fromTo('[data-hero-img]', { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
          .to('[data-hero-scrim]', { autoAlpha: 0, duration: 0.6 }, 0.2)
          .to('[data-hero-content]', { yPercent: -18, autoAlpha: 0, duration: 0.55 }, 0)
          .to(section, { backgroundColor: '#f4efe7', duration: 0.5 }, 0.25)
          .fromTo('[data-hero-caption]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 0.65)

        // Hand-off: as The Story arrives, the framed photograph lags behind
        // (background) while its caption leads (foreground): layered depth.
        const story = document.getElementById('story')
        const handoff = { trigger: story, start: 'top bottom', end: 'top top', scrub: true }
        gsap.to('[data-hero-frame]', { y: () => window.innerHeight * 0.22, ease: 'none', scrollTrigger: handoff })
        gsap.to('[data-hero-caption]', { y: () => -window.innerHeight * 0.06, ease: 'none', scrollTrigger: handoff })
        return () => {
          section.dataset.theme = 'dark'
        }
      })

      mm.add(MQ.mobile, () => {
        gsap.to('[data-hero-img]', {
          yPercent: 14,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('[data-hero-content]', {
          yPercent: -10,
          autoAlpha: 0.2,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // The slideshow rests while the hero is off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  // Change of slide: the waiting card grows from its place in the deck until
  // it fills the screen, while the old picture drifts left, blurs and sinks
  // into the background. The new one then settles slowly while it is on show.
  useGSAP(
    () => {
      const from = shown.current
      const to = active
      if (from === to) return
      slideTl.current?.progress(1)
      shown.current = to
      const slides = gsap.utils.toArray<HTMLElement>('[data-hero-slide]')
      const out = slides[from]
      const next = slides[to]
      const done = () => {
        gsap.set(out, { autoAlpha: 0, xPercent: 0, scale: 1, filter: 'none', zIndex: 0 })
        gsap.set(next, { clearProps: 'clipPath' })
      }

      gsap.fromTo('[data-slide-label]', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', delay: reduced ? 0 : 0.4 })

      if (reduced) {
        // No movement: a quiet cross-fade
        startRect.current = null
        gsap.set(out, { zIndex: 1 })
        gsap.set(next, { autoAlpha: 0, zIndex: 2 })
        slideTl.current = gsap.timeline({ onComplete: done }).to(next, { autoAlpha: 1, duration: 0.6, ease: 'power1.inOut' })
        return
      }

      // The card's rectangle, in the slideshow's own (possibly scaled) coordinates;
      // without a visible card the new slide opens from the right-hand edge
      const stage = next.parentElement!
      const box = stage.getBoundingClientRect()
      const k = box.width / stage.offsetWidth || 1
      const r = startRect.current
      startRect.current = null
      const start = r
        ? `inset(${(r.top - box.top) / k}px ${(box.right - r.right) / k}px ${(box.bottom - r.bottom) / k}px ${(r.left - box.left) / k}px round 4px)`
        : `inset(0px 0px 0px ${stage.offsetWidth}px round 0px)`

      gsap.set(out, { zIndex: 1 })
      gsap.set(next, { autoAlpha: 1, zIndex: 2, xPercent: 0, clipPath: start })
      slideTl.current = gsap
        .timeline({ defaults: { duration: 1.5, ease: 'expo.inOut' }, onComplete: done })
        .to(next, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, 0)
        .to(out, { xPercent: -12, scale: 1.04, filter: 'blur(14px)', autoAlpha: 0.3, ease: 'power2.inOut' }, 0)
      gsap.fromTo(next.querySelectorAll('[data-slide-img]'), { scale: 1.18 }, { scale: 1, duration: heroHold + 1.5, ease: 'power1.out', overwrite: true })
    },
    { scope: root, dependencies: [active] },
  )

  // The timer: the active bar fills while its slide is on show, then the next one comes
  useEffect(() => {
    bars.current.forEach((b, i) => b && i !== active && gsap.set(b, { scaleX: 0 }))
    const t = gsap.fromTo(
      bars.current[active],
      { scaleX: 0 },
      { scaleX: 1, duration: heroHold, ease: 'none', paused: true, onComplete: () => go((active + 1) % count) },
    )
    timer.current = t
    return () => {
      t.kill()
    }
  }, [active])
  useEffect(() => {
    if (playing) timer.current?.play()
    else timer.current?.pause()
  }, [playing, active])

  const video = site.heroVideo && !reduced ? site.heroVideo : null
  const current = heroSlides[active]

  return (
    <section ref={root} id="top" data-theme="dark" aria-label="Introduction" className="relative h-svh min-h-[30rem] overflow-hidden md:min-h-[36rem] bg-ink text-ivory">
      {/* The page's one heading: outside the animated content so it is never hidden from assistive tech */}
      <h1 className="sr-only">
        {site.name}: {site.tagline}
      </h1>

      <div data-hero-frame className="absolute inset-0">
        <div data-hero-zoom className="absolute inset-0">
          <div data-hero-img className="absolute inset-0">
            <div aria-roledescription="carousel" aria-label="What we make" role="region" className="absolute inset-0 overflow-hidden">
              {heroSlides.map((slide, i) => (
                <div
                  key={slide.label}
                  data-hero-slide
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}: ${slide.label}`}
                  aria-hidden={i !== active}
                  inert={i !== active}
                  className={cn('absolute inset-0 overflow-hidden', i !== 0 && 'invisible')}
                >
                  <div data-slide-inner className="absolute inset-0 flex">
                    {slide.slots.map((slot, j) => (
                      <div key={slot} className={cn('relative h-full flex-1 overflow-hidden', j > 0 && 'hidden landscape:block')}>
                        <span data-slide-img className="absolute inset-0 block">
                          {i === 0 && j === 0 && video ? (
                            <video className="h-full w-full object-cover" autoPlay muted loop playsInline poster={placeholderSrc(slot)}>
                              {video.webm && <source src={video.webm} type="video/webm" />}
                              <source src={video.mp4} type="video/mp4" />
                            </video>
                          ) : (
                            <Media slot={slot} fill priority={i === 0 && j === 0} sizes={heroSizes(slide)} className="bg-charcoal" tag={false} />
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          data-hero-scrim
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(41_35_31/0.55),rgb(41_35_31/0.12)_28%,rgb(41_35_31/0.12)_46%,rgb(41_35_31/0.8))]"
        />
        {/* Tablets and up: the copy sits on the left, so that side is shaded for any photograph */}
        <div
          data-hero-scrim
          aria-hidden
          className="absolute inset-0 hidden bg-[linear-gradient(to_right,rgb(41_35_31/0.62),rgb(41_35_31/0.2)_38%,rgb(41_35_31/0)_55%,rgb(41_35_31/0)_78%,rgb(41_35_31/0.4))] md:block"
        />
        {/* Phones: the copy sits over the photograph, so the lower half is shaded more deeply */}
        <div
          data-hero-scrim
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(41_35_31/0)_40%,rgb(41_35_31/0.55)_62%,rgb(41_35_31/0.85))] md:hidden"
        />
      </div>

      {/* Appears once the image has settled into its frame (desktop) */}
      <div data-hero-caption className="page pointer-events-none absolute inset-x-0 bottom-[17vh] hidden text-ink opacity-0 lg:block">
        <div className="max-w-[26vw]">
          <p className="label text-gold-ink">
            Fig. {pad(active + 1)} — {current.label}
          </p>
          <p className="statement mt-5 text-h2">Garments made to the measure of your moment.</p>
        </div>
      </div>

      <div data-hero-content className="page relative flex h-full flex-col pt-header">
        <div className="flex items-start justify-between pt-5 lg:pt-8">
          <p className="label overflow-hidden">
            <span data-hero-line className="block">
              {site.offer}
            </span>
          </p>
          <p className="label hidden overflow-hidden text-right sm:block">
            <span data-hero-line className="block">
              {business.established || business.city ? (
                <>
                  {business.established && <>Est. {business.established}</>}
                  {business.established && business.city && <span className="mx-2 hidden opacity-50 sm:inline">—</span>}
                  {business.city && <span className="mt-1 block sm:mt-0 sm:inline">{business.city}</span>}
                </>
              ) : (
                'Made to measure'
              )}
            </span>
          </p>
        </div>

        {/* Which look is showing, with a way to pick one or pause */}
        <div data-hero-slides-nav className="mt-auto flex items-center justify-between gap-4 pb-5 md:pb-7">
          <a
            href={current.href}
            aria-live={playing ? 'off' : 'polite'}
            className="group flex min-h-11 min-w-0 items-center gap-3"
            onClick={(e) => {
              e.preventDefault()
              scrollTo(current.href)
            }}
          >
            <span className="label hidden whitespace-nowrap tabular-nums text-ivory/75 sm:inline">
              {pad(active + 1)} / {pad(count)}
            </span>
            <span className="overflow-hidden pb-[0.12em]">
              <span data-slide-label className="block whitespace-nowrap font-serif text-[1.15rem] italic leading-tight min-[390px]:text-[1.3rem] md:text-[1.6rem]">
                {current.label}
              </span>
            </span>
            <span className="label link-draw hidden text-[0.625rem] text-ivory/85 sm:inline">View</span>
          </a>
          <div className="flex shrink-0 items-center">
            {heroSlides.map((slide, i) => (
              <button
                key={slide.label}
                type="button"
                aria-label={`Show ${slide.label}`}
                aria-current={i === active}
                onClick={() => go(i)}
                className="group flex h-11 w-4 items-center px-0.5 min-[390px]:w-6 md:w-9"
              >
                <span className="relative block h-0.5 w-full overflow-hidden bg-ivory/45 transition-colors group-hover:bg-ivory/70">
                  <span
                    ref={(el) => {
                      bars.current[i] = el
                    }}
                    className="absolute inset-0 origin-left scale-x-0 bg-ivory"
                  />
                </span>
              </button>
            ))}
            <button
              type="button"
              aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
              onClick={() => setPaused(!isPaused)}
              className="ml-1 flex size-11 items-center justify-center min-[390px]:ml-2"
            >
              <span className="flex size-8 items-center justify-center rounded-full border border-ivory/35 transition-colors hover:border-ivory">
                <svg aria-hidden viewBox="0 0 10 10" className="size-2.5 fill-current">
                  <path d={isPaused ? 'M2.5 1l6.5 4-6.5 4z' : 'M2 1h2v8H2zM6 1h2v8H6z'} />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4 pb-4 md:gap-8 md:pb-6">
          <div className="flex flex-col gap-4 [@media(min-height:44rem)]:gap-6 md:gap-8">
            <p data-hero-tagline className="max-w-[17rem] font-serif text-lead italic leading-snug md:max-w-sm md:text-[1.5rem]">
              {site.tagline}
            </p>
            {/* Booking call-to-action */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                data-hero-cta
                href="#book"
                data-source="hero-book"
                className="btn btn-on-dark"
                onClick={(e) => {
                  e.preventDefault()
                  scrollTo('#book')
                }}
              >
                Book an appointment
              </a>
              <a
                data-hero-cta
                href={whatsappLink(messages.general())}
                target="_blank"
                rel="noopener noreferrer"
                data-source="hero-whatsapp"
                className="label link-draw inline-flex min-h-11 items-center gap-2"
              >
                <WhatsApp size={16} /> WhatsApp us
              </a>
            </div>
          </div>
          {/* Up next: the coming looks wait as cards; the first one grows into the next slide */}
          <div data-hero-cue className="flex shrink-0 items-start gap-3 max-[359px]:hidden">
            <p aria-hidden className="label hidden text-[0.625rem] text-ivory/75 [writing-mode:vertical-rl] lg:block">
              Up next
            </p>
            <div data-deck>
              {heroSlides.map((slide, i) => {
                const gone = i === active
                const slot = gone ? 0 : Math.min((i - active - 1 + count) % count, 3)
                return (
                  <button
                    key={slide.label}
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    data-deck-card={i}
                    data-slot={slot}
                    data-gone={gone || undefined}
                    style={{ '--slot': slot } as React.CSSProperties}
                    onClick={() => go(i)}
                    className="group overflow-hidden rounded-[4px] bg-charcoal shadow-[0_24px_40px_-20px_rgb(0_0_0/0.7)] ring-1 ring-ivory/15"
                  >
                    <Media
                      slot={slide.slots[0]}
                      fill
                      sizes="(min-width: 1024px) 13vw, 64px"
                      tag={false}
                      className="transition-transform duration-700 ease-silk group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-ink/85 to-transparent px-3 pb-2.5 pt-10 text-left lg:block">
                      <span className="label block text-[0.6rem] leading-snug text-ivory">
                        {pad(i + 1)} · {slide.label}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* The name at full voice: BLESSING in the serif, FASHIONS in Inter Display, set to the same width */}
        <div aria-hidden className="pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center lg:-mb-[0.06em] lg:pb-0">
          <span
            data-hero-word
            className="block whitespace-nowrap font-serif text-[min(17.5vw,19.5rem,calc((max(100svh,36rem)_-_26.5rem)/1.62))] font-[350] uppercase leading-[0.8] tracking-[-0.01em]"
          >
            {site.wordmark}
          </span>
          <span data-hero-word className="display-sans mt-[0.04em] block whitespace-nowrap text-[min(15.9vw,17.7rem,calc((max(100svh,36rem)_-_26.5rem)*0.5609))] uppercase leading-[0.86]">
            {site.wordmarkSecond}
          </span>
        </div>
      </div>
    </section>
  )
}
