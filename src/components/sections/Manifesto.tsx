import { useRef } from 'react'
import { gsap, MQ, SplitText } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { site, chapterNum } from '../../content/site'
import { business } from '../../config/business'
import { ChapterMarker } from '../ui/ChapterMarker'
import { Media } from '../ui/Media'
import { SetupHint } from '../ui/SetupHint'

/** Proof figures, only from real values in src/config/business.ts */
const years = business.established ? new Date().getFullYear() - Number(business.established) : 0
const stats = [
  years > 0 && { value: years, suffix: '', label: 'Years at the cutting table' },
  business.garmentsMade && { value: business.garmentsMade, suffix: '+', label: 'Garments made by hand' },
].filter(Boolean) as { value: number; suffix: string; label: string }[]

/**
 * 01 · The Story
 * One statement, read word by word as you scroll. A small founder portrait
 * floats off-grid; proof numerals sit on a tape-measure ruler.
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const statement = root.current!.querySelector<HTMLElement>('[data-manifesto]')!
        const split = SplitText.create(statement, {
          type: 'words',
          wordsClass: 'split-word',
          aria: 'none',
          autoSplit: true,
          // Read-along: each word warms from stone to its own colour (ink, or gold for the
          // italic words). Stone already passes AA on ivory, so every state stays readable.
          onSplit: (self) => {
            const stone = getComputedStyle(document.documentElement).getPropertyValue('--color-stone').trim()
            const tl = gsap.timeline({ scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 45%', scrub: true } })
            self.words.forEach((w, i) => {
              const own = getComputedStyle(w).color
              tl.fromTo(w, { color: stone }, { color: own, ease: 'none', duration: 1 }, i * 0.1)
            })
            return tl
          },
        })

        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count)
          const counter = { v: 0 }
          gsap.to(counter, {
            v: target,
            duration: 2.2,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(counter.v))
            },
          })
        })

        if (business.founder) {
          gsap.from('[data-signature-line]', {
            scaleX: 0,
            duration: 1.6,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: '[data-signature-line]', start: 'top 90%', once: true },
          })
        }
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="story" data-theme="light" className="section-y relative overflow-hidden bg-ivory">
      <div className="page grid-page gap-y-14 md:gap-y-20">
        <ChapterMarker num={chapterNum('story')} title="The Story" className="col-span-full lg:col-start-2" />

        <p
          data-manifesto
          className="col-span-4 font-serif text-[clamp(2rem,4.6vw,4.5rem)] leading-[1.08] tracking-[-0.01em] md:col-span-8 lg:col-span-8 lg:col-start-2"
        >
          Some garments are bought. Ours are <em className="text-gold-ink">begun</em>, with a conversation, a line of chalk,
          and the quiet certainty that it was made for <em className="text-gold-ink">you alone.</em>
        </p>

        {/* Foreground layer: the portrait travels a little faster than the statement */}
        <div
          data-parallax="6"
          className="col-span-3 col-start-2 md:col-span-3 md:col-start-6 lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-2 lg:mt-48"
        >
          <Media slot="founder-portrait" reveal="center" parallax={7} sizes="(min-width: 1024px) 22vw, 60vw" />
          {business.founder ? (
            <p className="mt-3 text-caption text-stone">
              {business.founder}, {business.founderRole}
            </p>
          ) : (
            <p className="mt-3">
              <SetupHint>Founder name</SetupHint>
            </p>
          )}
        </div>

        <div className="col-span-4 md:col-span-6 lg:col-span-5 lg:col-start-2">
          <p data-reveal className="text-lead text-stone">
            {site.name} is a bespoke atelier{business.city ? ` in ${business.city}` : ''}.{' '}
            {business.established ? `Since ${business.established}, every` : 'Every'} garment has been designed, cut and finished by
            hand for one person and one occasion. Nothing comes off a rail.
          </p>
          {business.founder && (
            <div className="mt-10">
              <p className="serif-italic text-h3">{business.founder}</p>
              <span data-signature-line className="mt-2 block h-px w-40 origin-left bg-gold" />
            </div>
          )}
        </div>

        {/* The tape-measure ruler carries the proof figures; with no figures set it is left out */}
        {(stats.length > 0 || business.showSetupHints) && (
          <div className="col-span-4 mt-6 md:col-span-8 lg:col-span-10 lg:col-start-2 lg:mt-16">
            <div data-draw className="tick-ruler text-ink" aria-hidden />
            {stats.length === 0 && (
              <p className="mt-6">
                <SetupHint>Figures: set "established" and "garmentsMade" to show real numbers here</SetupHint>
              </p>
            )}
            <dl className="mt-8 grid grid-cols-2 gap-4 md:max-w-2xl md:gap-8">
              {stats.map((s) => (
                <div key={s.label} data-reveal className="flex flex-col-reverse">
                  <dt className="label mt-3 max-w-[12rem] text-stone">{s.label}</dt>
                  <dd className="font-serif text-[clamp(2.5rem,6vw,5.5rem)] leading-none lining-nums tabular-nums">
                    <span data-count={s.value}>{s.value}</span>
                    <span className="text-gold-ink">{s.suffix}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  )
}
