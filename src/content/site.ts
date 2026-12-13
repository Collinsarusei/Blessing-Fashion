// Brand copy. Contact details, location, hours and socials: src/config/business.ts
// Values marked PLACEHOLDER must be confirmed by the client before launch.
import { showTestimonials } from './testimonials.ts'

export const site = {
  name: 'Blessing Fashions and Tailoring',
  wordmark: 'Blessing',
  /** Second line of the hero wordmark, set as large as the first */
  wordmarkSecond: 'Fashions',
  descriptor: 'Fashions & Tailoring',
  /** What the business sells, in one line (hero, footer) */
  offer: 'Fashion · Tailoring · Jewellery',
  tagline: 'Garments made to the measure of your moment.',

  // Contact details, founder, location, hours, socials and figures live in src/config/business.ts

  /** Optional hero film. Put the files in /public/media/video and set the paths. */
  heroVideo: null as null | { mp4: string; webm?: string; mobileMp4?: string },
} as const

/** Homepage chapters, in page order; drives the menu, chapter rail and anchors. Numbers follow the order. */
const chapterList = [
  { id: 'story', title: 'The Story' },
  { id: 'atelier', title: 'The Atelier' },
  { id: 'services', title: 'The Offering' },
  { id: 'collection', title: 'The Lookbook' },
  { id: 'store', title: 'Our Store' },
  { id: 'jewellery', title: 'The Jewellery' },
  { id: 'process', title: 'The Process' },
  { id: 'testimonials', title: 'In Their Words' },
  { id: 'book', title: 'Begin' },
  { id: 'contact', title: 'Visit' },
] as const

export type ChapterId = (typeof chapterList)[number]['id']

export const chapters = chapterList
  .filter((c) => c.id !== 'testimonials' || showTestimonials)
  .map((c, i) => ({ ...c, num: String(i + 1).padStart(2, '0') }))

/** "01", "02"… for a chapter, so inserting a chapter renumbers every section */
export const chapterNum = (id: ChapterId) => chapters.find((c) => c.id === id)!.num

/** Plain-language links for the desktop header (the menu keeps the chapter titles) */
export const navLinks: { id: ChapterId; label: string }[] = [
  { id: 'services', label: 'Services' },
  { id: 'collection', label: 'Lookbook' },
  { id: 'store', label: 'Our Store' },
  { id: 'jewellery', label: 'Jewellery' },
  { id: 'contact', label: 'Contact' },
]
