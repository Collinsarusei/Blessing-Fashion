import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'ink' | 'on-dark' | 'gold'

type Common = { variant?: Variant; children: ReactNode; className?: string }
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

const variants: Record<Variant, string> = {
  ink: '',
  'on-dark': 'btn-on-dark',
  gold: 'btn-gold',
}

/** Hairline button; the fill rises like a veil on hover. */
export function Button(props: AsLink | AsButton) {
  const { variant = 'ink', className, children, ...rest } = props
  const cls = cn('btn', variants[variant], className)
  if (props.href !== undefined) {
    const external = /^https?:/.test(props.href)
    return (
      <a
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  )
}
