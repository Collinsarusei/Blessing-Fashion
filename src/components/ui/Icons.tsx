// Thin monoline icons (1.25px stroke). Decorative by default.
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const ArrowRight = ({ size = 18, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="M3 12h17M14 6l6 6-6 6" />
  </svg>
)

export const ArrowUpRight = ({ size = 16, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

export const ArrowLeft = ({ size = 18, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="M21 12H4M10 6l-6 6 6 6" />
  </svg>
)

export const Plus = ({ size = 18, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="M12 4v16M4 12h16" />
  </svg>
)

export const Close = ({ size = 18, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="m5 5 14 14M19 5 5 19" />
  </svg>
)

/** Monoline chat glyph used for WhatsApp CTAs (not the green brand mark) */
export const WhatsApp = ({ size = 18, ...p }: IconProps) => (
  <svg viewBox="0 0 24 24" {...base(size)} {...p}>
    <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6Z" />
    <path d="M9.2 8.6c.2-.5.6-.6 1-.5l.6 1.5-.6.8c.5 1 1.3 1.8 2.4 2.4l.8-.6 1.5.6c.1.4 0 .8-.5 1-1.6.7-5.6-2.6-5.2-5.2Z" />
  </svg>
)
