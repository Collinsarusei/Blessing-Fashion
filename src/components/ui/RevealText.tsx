import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, MQ, SplitText } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'

type RevealTextProps = {
  as?: ElementType
  children: ReactNode
  className?: string
  /** What rises out of its mask */
  by?: 'lines' | 'words' | 'chars'
  delay?: number
  stagger?: number
  start?: string
  id?: string
}

/**
 * Text that rises line by line out of a mask as it scrolls into view.
 * Re-splits automatically on resize / font load. Reduced motion: plain text.
 */
export function RevealText({
  as: Tag = 'div',
  children,
  className,
  by = 'lines',
  delay = 0,
  stagger,
  start = 'top 85%',
  id,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null)

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const el = ref.current
        if (!el) return
        const split = SplitText.create(el, {
          type: by === 'lines' ? 'lines' : `lines,${by}`,
          // aria-label is only valid on headings; elsewhere the split text itself stays readable
          aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
          mask: by,
          linesClass: 'split-line',
          wordsClass: 'split-word',
          charsClass: 'split-char',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self[by], {
              yPercent: 115,
              duration: 1.2,
              ease: 'expo.out',
              delay,
              stagger: stagger ?? (by === 'chars' ? 0.03 : by === 'words' ? 0.04 : 0.1),
              scrollTrigger: { trigger: el, start, once: true },
            }),
        })
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  )
}
