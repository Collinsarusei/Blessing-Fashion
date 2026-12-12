// From Sketch to Seam. Confirm the number of fittings and timelines with the client.

export const processSteps = [
  {
    num: '01',
    title: 'Consultation',
    text: 'We begin with a conversation about your occasion, your vision, the way you move and the budget you have in mind. Bring photographs, a feeling, or nothing at all.',
    note: 'In studio or by video call',
    image: 'process-consultation',
  },
  {
    num: '02',
    title: 'Design & Cloth',
    text: 'Sketches take shape and fabric is chosen by hand. You feel the weight of the silk and see the lace in daylight before a single cut is made.',
    note: 'Sketches & swatches',
    image: 'process-design',
  },
  {
    num: '03',
    title: 'The Measure',
    text: 'Your measurements, taken by hand and recorded in your own pattern, which is kept for every garment you make with us after.',
    note: 'Taken by hand',
    image: 'process-measure',
  },
  {
    num: '04',
    title: 'The Fittings',
    text: 'Two to four fittings refine every line. We pin, adjust, and pin again until the garment sits as if it grew around you.',
    note: '2–4 fittings',
    image: 'process-fitting',
  },
  {
    num: '05',
    title: 'The Reveal',
    text: 'A final press, a last look in the mirror, and the garment is yours. This is the moment we make everything for.',
    note: 'Collection & final press',
    image: 'process-reveal',
  },
] as const

export const timelines = [
  { label: 'Bridal', value: 'from 12 weeks' },
  { label: 'Occasion', value: 'from 3 weeks' },
  { label: 'Alterations', value: 'from 5 days' },
] // PLACEHOLDER
