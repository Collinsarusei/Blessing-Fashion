// ⚠ PLACEHOLDER testimonials, written only to design the layout.
// They MUST be replaced with real client words (with written consent) before
// launch. Publishing invented reviews would mislead visitors.

import { business } from '../config/business.ts'

export type Testimonial = {
  quote: string
  name: string
  occasion: string
  portrait?: string // media slot id
}

export const testimonials: Testimonial[] = [
  {
    quote: 'I walked in with a photograph and a feeling. I walked out in the most beautiful thing I have ever worn, and it fit like it already knew me.',
    name: '[Client name]',
    occasion: 'Bride · 2025',
    portrait: 'client-01',
  },
  {
    quote: 'Every fitting felt like an occasion of its own. Nothing was rushed, and nothing was left to chance.',
    name: '[Client name]',
    occasion: 'Graduation · 2025',
    portrait: 'client-02',
  },
  {
    quote: 'Blessing dressed my mother, my sisters and me for the same day, and somehow each of us looked like ourselves.',
    name: '[Client name]',
    occasion: 'Family wedding · 2024',
    portrait: 'client-03',
  },
  {
    quote: 'I have bought expensive clothes before. This was the first time a garment was made for me, and I could feel the difference all night.',
    name: '[Client name]',
    occasion: 'Anniversary gala · 2025',
    portrait: 'client-04',
  },
]

/**
 * The "In Their Words" chapter is published only once at least one quote has a
 * real client name (not "[Client name]"); until then it is left out of the page,
 * the menu and the chapter numbers. showSetupHints shows it anyway, for editing.
 */
export const showTestimonials = testimonials.some((t) => !t.name.startsWith('[')) || business.showSetupHints
