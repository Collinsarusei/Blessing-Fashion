// The Jewellery. One entry per piece or set, in display order.
// `slot` is the image: a media slot in src/content/media-slots.json. To use the
// client's own photograph, save it as media-src/<slot>.jpg and run `npm run photos`.
// Confirm names and wording with the client; add prices only if she wants them shown.

export type JewelleryPiece = {
  slot: string
  name: string
  description: string
}

export const jewelleryIntro =
  'Clothing is the heart of the atelier; jewellery completes it. Necklaces, bracelets, earrings and matching sets, chosen to sit with what you wear.'

export const jewellery: JewelleryPiece[] = [
  {
    slot: 'jewellery-01',
    name: 'Layered drop necklaces',
    description: 'Four fine gold chains, three with crystal pear drops. Wear them together or one at a time.',
  },
  {
    slot: 'jewellery-02',
    name: 'Clover bracelet',
    description: 'Black four-leaf motifs edged in gold, on a fine adjustable chain.',
  },
  {
    slot: 'jewellery-03',
    name: 'Bow necklace & studs',
    description: 'A gold bow pendant with matching bow earrings, boxed as a gift.',
  },
  {
    slot: 'jewellery-04',
    name: 'Butterfly set',
    description: 'Glittering butterfly drop earrings, a pendant necklace and an open cuff.',
  },
  {
    slot: 'jewellery-05',
    name: 'Black flower set',
    description: 'Necklace, studs, ring, bangle and bracelet in gold with black flower motifs.',
  },
]
