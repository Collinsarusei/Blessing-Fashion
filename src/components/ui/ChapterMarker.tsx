import { cn } from '../../lib/cn'

/** "02 —— The Atelier": numbered chapter eyebrow (Measure motif) */
export function ChapterMarker({
  num,
  title,
  dark,
  className,
}: {
  num: string
  title: string
  dark?: boolean
  className?: string
}) {
  return (
    <p data-reveal className={cn('label flex items-center gap-4', className)}>
      <span className={dark ? 'text-gold' : 'text-gold-ink'}>{num}</span>
      <span aria-hidden data-draw className="h-px w-10 bg-current opacity-40" />
      <span>{title}</span>
    </p>
  )
}
