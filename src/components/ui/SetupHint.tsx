import type { ReactNode } from 'react'
import { business } from '../../config/business'
import { cn } from '../../lib/cn'

/**
 * Marks a business detail that has not been provided yet, e.g. "Studio address".
 * Visible only while `showSetupHints` is true in src/config/business.ts,
 * so a missing detail is flagged instead of invented.
 */
export function SetupHint({ children, className }: { children: ReactNode; className?: string }) {
  if (!business.showSetupHints) return null
  return (
    <span className={cn('setup-hint', className)} title="Add this in src/config/business.ts">
      Not set · {children}
    </span>
  )
}
