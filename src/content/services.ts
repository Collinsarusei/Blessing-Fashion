// The Offering. Confirm list, wording, timelines and pricing with the client.
// PLACEHOLDER copy throughout.

export type Service = {
  id: string
  name: string
  summary: string
  details: string
  includes: string[]
  timeline: string
  /** Label for `timeline` (default "Timeline") */
  timelineLabel?: string
  price: string
  /** Main button text (default "Book this service") */
  cta?: string
  image: string // media slot id
}

export const services: Service[] = [
  {
    id: 'bridal',
    name: 'Bridal & Bridesmaids',
    summary: 'Gowns, reception looks and coordinated bridal parties.',
    details:
      'Your wedding gown begins months before the day, with a conversation about who you are and how you want to feel walking in. We design, cut and finish every bridal piece by hand, and dress the whole party so the day looks like one story.',
    includes: ['Design consultation & sketches', 'Fabric & lace sourcing', 'Three to four fittings', 'Final press & steaming'],
    timeline: 'From 12 weeks',
    price: 'On consultation',
    image: 'service-bridal',
  },
  {
    id: 'evening',
    name: 'Evening & Occasion',
    summary: 'For galas, anniversaries, graduations and every entrance.',
    details:
      'Pieces made to be remembered in photographs and in person. Structured silhouettes, fluid silks, considered details, cut precisely to your measure.',
    includes: ['Design consultation', 'Fabric guidance', 'Two to three fittings'],
    timeline: 'From 3 weeks',
    price: 'On consultation',
    image: 'service-evening',
  },
  {
    id: 'traditional',
    name: 'Traditional & Cultural',
    summary: 'Heritage attire, made with respect and modern precision.',
    details:
      'Ceremonial and cultural garments that honour where you come from, tailored with the same care as couture, in the fabrics you choose or the ones we source for you.',
    includes: ['Fabric selection or bring your own', 'Family & group orders', 'Two fittings'],
    timeline: 'From 2 weeks',
    price: 'On consultation',
    image: 'service-traditional',
  },
  {
    id: 'everyday',
    name: 'Everyday & Workwear',
    summary: 'Tailored day dresses, suits and separates that simply fit.',
    details:
      'The garments you live in deserve the same attention. Clean lines, honest fabrics and a fit that makes the morning easier.',
    includes: ['Pattern made to your measure', 'Two fittings', 'Repeat orders from your saved pattern'],
    timeline: 'From 10 days',
    price: 'On consultation',
    image: 'service-everyday',
  },
  {
    id: 'menswear',
    name: 'Menswear & Suiting',
    summary: 'Suits and traditional menswear, cut to the shoulder.',
    details:
      'Tailoring for grooms, fathers and gentlemen who would rather be measured than guessed. Remove this service if it is not offered.',
    includes: ['Full measurement', 'Two fittings', 'Finishing & pressing'],
    timeline: 'From 3 weeks',
    price: 'On consultation',
    image: 'service-menswear',
  },
  {
    id: 'alterations',
    name: 'Alterations & Restyling',
    summary: 'A second life for the pieces you already love.',
    details:
      'From a perfect hem to a complete reimagining of a family garment, we alter and restyle with the same hands that make from scratch.',
    includes: ['Assessment & quote', 'One fitting', 'Express service on request'],
    timeline: 'From 5 days',
    price: 'Quoted per piece',
    image: 'service-alterations',
  },
  {
    id: 'jewellery',
    name: 'Jewellery & Accessories',
    summary: 'Necklaces, bracelets, earrings and sets to finish the look.',
    details:
      'Clothing is the heart of the atelier; jewellery completes it. Delicate chains for every day, statement sets for the occasion, and pieces chosen to sit with what you wear. Tell us the outfit and we will suggest what finishes it.',
    includes: ['Necklaces & pendants', 'Bracelets & bangles', 'Earrings, rings & matching sets'],
    timeline: 'Ask on WhatsApp',
    timelineLabel: 'Availability',
    price: 'On request',
    cta: 'Order or enquire',
    image: 'service-jewellery',
  },
]
