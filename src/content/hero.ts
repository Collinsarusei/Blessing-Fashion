// The hero slideshow: one full-screen slide for each thing the business makes
// or sells, with the coming looks waiting beside the copy as an "up next" deck
// of cards. Every few seconds the first card grows into the full picture and
// the old one drifts left, blurs and sinks away.
//
// Each slide lists one or more media slots (any slot id from media-slots.json
// or a lookbook photo id from portfolio.json). The FIRST slot is the one shown
// on its card and on portrait screens (phones, upright tablets); on landscape
// screens a slide with three photos shows them side by side, so portrait
// photographs fill a wide screen without being blown up or cropped hard. A
// slide with one photo should use a landscape picture.

export type HeroSlide = {
  label: string
  /** Where "View" goes */
  href: `#${string}`
  slots: [string, ...string[]]
}

export const heroSlides: HeroSlide[] = [
  { label: 'Bridal', href: '#collection', slots: ['menu-services', 'service-bridal', 'bridal-gown-02'] },
  { label: 'African fashion', href: '#collection', slots: ['african-fashion-01', 'custom-dress-03', 'african-fashion-03'] },
  { label: 'Menswear', href: '#collection', slots: ['menswear-02', 'african-fashion-05', 'bridal-party-01'] },
  { label: 'Bridal party', href: '#collection', slots: ['flower-girl-01', 'flower-girl-02', 'flower-girl-04'] },
  { label: 'Jewellery', href: '#jewellery', slots: ['jewellery-01', 'jewellery-03', 'jewellery-05'] },
  { label: 'Evening', href: '#collection', slots: ['occasion-02', 'occasion-01', 'custom-dress-02'] },
]

/** Seconds each slide stays before the next one takes over */
export const heroHold = 4

/** `sizes` for one photo of a slide: full width, or a third of it on landscape screens when the slide has three */
export const heroSizes = (slide: HeroSlide) => (slide.slots.length > 1 ? '(orientation: landscape) 34vw, 100vw' : '100vw')

/** The first slide's first photo is preloaded (vite.config.ts) */
export const heroLeadSlot = heroSlides[0].slots[0]
export const heroLeadSizes = heroSizes(heroSlides[0])
