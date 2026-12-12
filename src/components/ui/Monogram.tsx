import { cn } from '../../lib/cn'

/** "B" monogram inside a thread ring. Replace with the client's mark if one exists. */
export function Monogram({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn('shrink-0', className)} aria-hidden>
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text
        x="50"
        y="51"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        style={{ fontFamily: 'var(--font-serif)', fontSize: 58, fontStyle: 'italic', fontWeight: 400 }}
      >
        B
      </text>
    </svg>
  )
}
