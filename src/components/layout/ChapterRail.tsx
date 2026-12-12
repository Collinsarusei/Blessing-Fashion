import { useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { cn } from '../../lib/cn'
import { chapters } from '../../content/site'
import { useScroll } from '../../providers/SmoothScroll'
import type { Theme } from '../../lib/store'

/**
 * Desktop "tape measure" navigation in the left margin: one tick per
 * chapter, a gold thread that fills with reading progress, and the current
 * chapter's number and title. Hidden on smaller screens.
 */
export function ChapterRail() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(-1)
  const [theme, setTheme] = useState<Theme>('light')
  const { scrollTo } = useScroll()

  useDeferredGSAP(
    () => {
      // Elements, not selector strings: strings would be scoped to the rail itself
      const byId = (id: string) => document.getElementById(id)
      const story = byId('story')
      gsap.to('[data-rail-fill]', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: story, start: 'top center', endTrigger: document.body, end: 'bottom bottom', scrub: 0.3, refreshPriority: -1 },
      })
      chapters.forEach((c, i) => {
        ScrollTrigger.create({
          trigger: byId(c.id),
          start: 'top center',
          end: 'bottom center',
          refreshPriority: -1,
          onToggle: (self) => self.isActive && setActive(i),
        })
      })
      ScrollTrigger.create({
        trigger: story,
        start: 'top center',
        refreshPriority: -1,
        onEnter: () => gsap.to(root.current, { autoAlpha: 1, duration: 0.6 }),
        onLeaveBack: () => {
          gsap.to(root.current, { autoAlpha: 0, duration: 0.4 })
          setActive(-1)
        },
      })
      document.querySelectorAll<HTMLElement>('section[data-theme], footer[data-theme]').forEach((s) => {
        ScrollTrigger.create({
          trigger: s,
          start: 'top center',
          end: 'bottom center',
          refreshPriority: -1,
          onToggle: (self) => self.isActive && setTheme(s.dataset.theme as Theme),
        })
      })
    },
    { scope: root },
  )

  const current = chapters[active]

  return (
    <nav
      ref={root}
      aria-label="Chapter progress"
      className={cn(
        'invisible fixed left-[calc(var(--page-margin)/2-0.5rem)] top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 opacity-0 transition-colors duration-700 xl:flex',
        theme === 'dark' ? 'text-ivory' : 'text-ink',
      )}
    >
      <span className={cn('label lining-nums tabular-nums', theme === 'dark' ? 'text-gold' : 'text-gold-ink')}>{current?.num ?? '00'}</span>
      <div className="relative h-[40vh] w-4">
        <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current opacity-20" />
        <span
          data-rail-fill
          className="absolute left-1/2 top-0 h-full w-px origin-top bg-gold"
          style={{ transform: 'translateX(-50%) scaleY(0)' }}
        />
        <ol>
          {chapters.map((c, i) => (
            <li key={c.id} className="absolute left-0 w-full" style={{ top: `${(i / (chapters.length - 1)) * 100}%` }}>
              <button
                className="group relative -mt-2 flex h-4 w-full items-center justify-center"
                onClick={() => scrollTo(`#${c.id}`)}
                aria-label={`${c.num} ${c.title}`}
                aria-current={i === active ? 'step' : undefined}
              >
                <span
                  className={cn(
                    'h-px bg-current transition-all duration-500 ease-silk',
                    i === active ? 'w-4 opacity-100' : 'w-2 opacity-50 group-hover:w-4 group-hover:opacity-100',
                  )}
                />
                <span className="label pointer-events-none absolute left-7 whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {c.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <span className="label h-28 overflow-hidden whitespace-nowrap opacity-70 [writing-mode:vertical-rl]">{current?.title}</span>
    </nav>
  )
}
