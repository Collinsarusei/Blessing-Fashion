import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../lib/gsap'
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/cn'
import { overlayOpen } from '../../lib/store'

/**
 * A labelled lens that follows the pointer over interactive media
 * (elements with data-cursor="View" etc.). The native cursor is never hidden.
 * Fine pointers only; off under reduced motion.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string | null>(null)
  const enabled = fine && !reduced
  const overlay = overlayOpen.use()
  const shown = label && !overlay ? label : null

  useEffect(() => {
    if (!enabled || !ref.current) return
    const xTo = gsap.quickTo(ref.current, 'x', { duration: 0.55, ease: 'power3.out' })
    const yTo = gsap.quickTo(ref.current, 'y', { duration: 0.55, ease: 'power3.out' })
    let current: string | null = null
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX)
      yTo(e.clientY)
      const next = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? null
      if (next !== current) setLabel((current = next))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[80]">
      <div
        className={cn(
          'label flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivory text-ink transition-[scale,opacity] duration-500 ease-silk',
          shown ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
        )}
      >
        {shown}
      </div>
    </div>
  )
}
