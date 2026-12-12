import data from '../content/portfolio.json'
import { getPhoto, getPreview, getSlot } from './media'
import { business } from '../config/business'

/*
 * Everything the business owner edits lives in src/content/portfolio.json.
 * This module reads it, checks it, and turns any list of photographs into an
 * editorial magazine layout, so adding a photo never means touching a component.
 */

export type Category = { id: string; label: string; description?: string }

export type PortfolioItem = {
  /** Image file name in /media-src (without extension); also its unique id */
  photo: string
  /** A category id from `categories` */
  category: string
  title: string
  /** Design description: silhouette, cloth, finishing, occasion */
  description?: string
  /** Optional facts shown in the viewer, e.g. { "Cloth": "Silk mikado" } */
  details?: Record<string, string>
  /** Only needed before the photo is processed ("2:3", "16:9"…) */
  ratio?: string
  /** Alt text; defaults to the title */
  alt?: string
}

export const categories: Category[] = data.categories

const known = new Set(categories.map((c) => c.id))
const seen = new Set<string>()
export const items: PortfolioItem[] = (data.items as PortfolioItem[]).filter((item) => {
  const problems = [
    !item.photo && 'missing "photo"',
    !item.title && 'missing "title"',
    item.photo && seen.has(item.photo) && `duplicate photo "${item.photo}"`,
    !known.has(item.category) && `unknown category "${item.category}"`,
  ].filter(Boolean)
  if (item.photo) seen.add(item.photo)
  if (problems.length && import.meta.env.DEV) console.warn(`portfolio.json → ${item.photo || item.title || '(item)'}: ${problems.join(', ')}`)
  // Keep items with an unknown category (they still show under "All"), drop broken ones
  return item.photo && item.title && !(problems as string[]).some((p) => p.startsWith('duplicate'))
}).map((item) => {
  // A design-preview image is captioned for what it actually shows, not with the brief for the real photo
  const preview = getPhoto(item.photo) ? null : getPreview(item.photo)
  if (preview) return { ...item, title: preview.title ?? item.title, description: preview.description ?? item.description, alt: preview.alt }
  // A note to the owner ("Placeholder image. Replace with…") is never shown to visitors
  if (item.description?.startsWith('Placeholder image') && !business.showSetupHints) return { ...item, description: undefined }
  return item
})

export const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? id

/** True until a customer-approved photograph has been processed with `npm run photos` */
export const isPlaceholder = (item: PortfolioItem) => !getPhoto(item.photo)

/** Filters shown above the gallery: "All" + every category that has photographs */
export const filters = [
  { id: 'all', label: 'All', description: undefined as string | undefined, count: items.length },
  ...categories.map((c) => ({ ...c, count: items.filter((i) => i.category === c.id).length })).filter((c) => c.count > 0),
]

// ── Editorial layout ───────────────────────────────────────────────────────
// Photos are composed into "spreads", like pages of a magazine. Landscape
// photos get a spread of their own; portrait and square photos rotate through
// three asymmetric templates. Classes are written out in full so Tailwind
// can see them.

export type Template = 'A' | 'B' | 'C' | 'D' | 'S'
export type Spread = { template: Template; items: PortfolioItem[] }

/** Per template, per position: grid placement (tablet 8 cols, desktop 12 cols) and whether it is a lead image */
export const placements: Record<Template, { cls: string; lead?: boolean }[]> = {
  // Large left, small right dropped low
  A: [
    { cls: 'md:col-span-5 lg:col-span-7', lead: true },
    { cls: 'md:col-span-3 md:col-start-6 md:mt-32 lg:col-span-4 lg:col-start-9 lg:mt-[22vh]' },
  ],
  // Small left set high, large right
  B: [
    { cls: 'md:col-span-3 md:mt-20 lg:col-span-4 lg:col-start-2 lg:mt-[12vh]' },
    { cls: 'md:col-span-5 md:col-start-4 lg:col-span-6 lg:col-start-7', lead: true },
  ],
  // A landscape photograph across the page
  C: [{ cls: 'md:col-span-8 lg:col-span-10 lg:col-start-2', lead: true }],
  // Three photographs at three heights
  D: [
    { cls: 'md:col-span-4 lg:col-span-4' },
    { cls: 'md:col-span-4 md:col-start-5 md:mt-24 lg:col-span-3 lg:col-start-6 lg:mt-[18vh]' },
    { cls: 'md:col-span-5 md:col-start-2 md:mt-12 lg:col-span-3 lg:col-start-10 lg:mt-[6vh]' },
  ],
  // A single portrait, centred off-axis
  S: [{ cls: 'md:col-span-5 md:col-start-2 lg:col-span-5 lg:col-start-4', lead: true }],
}

const aspect = (item: PortfolioItem) => {
  const [w, h] = getSlot(item.photo).ratio.split(':').map(Number)
  return w / h
}

const cycle: { template: Template; size: number }[] = [
  { template: 'A', size: 2 },
  { template: 'D', size: 3 },
  { template: 'B', size: 2 },
]

export function composeSpreads(list: PortfolioItem[]): Spread[] {
  const spreads: Spread[] = []
  let buffer: PortfolioItem[] = []
  let turn = 0
  const flushRemainder = () => {
    if (buffer.length === 1) spreads.push({ template: 'S', items: buffer })
    else if (buffer.length === 2) spreads.push({ template: turn % 2 ? 'B' : 'A', items: buffer })
    else if (buffer.length) spreads.push({ template: 'D', items: buffer })
    if (buffer.length) turn++
    buffer = []
  }
  for (const item of list) {
    if (aspect(item) > 1.15) {
      flushRemainder()
      spreads.push({ template: 'C', items: [item] })
      continue
    }
    buffer.push(item)
    const next = cycle[turn % cycle.length]
    if (buffer.length === next.size) {
      spreads.push({ template: next.template, items: buffer })
      buffer = []
      turn++
    }
  }
  flushRemainder()
  return spreads
}
