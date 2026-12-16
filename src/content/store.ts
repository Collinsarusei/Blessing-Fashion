// Our Store: ready-made pieces in the shop, in display order.
// `slot` is the image: a media slot in src/content/media-slots.json, or a
// lookbook photo id from portfolio.json (the flower-girl dresses). To add a
// piece, save its photo as media-src/store-05.jpg, add a "store-05" slot to
// media-slots.json, run `npm run photos`, and add an entry here.
// Confirm names, sizes and wording with the client; add prices only if she wants them shown.

export type StoreCategory = { id: string; label: string }

export const storeCategories: StoreCategory[] = [
  { id: 'dresses', label: 'Dresses' },
  { id: 'gowns', label: 'Mermaid gowns' },
  { id: 'girls', label: 'Girls & flower girls' },
]

export type StoreItem = {
  slot: string
  category: StoreCategory['id']
  name: string
  description: string
}

export const storeIntro =
  'Ready-made pieces from the shop floor, from party dresses and mermaid gowns to flower-girl gowns. Ask about sizes and availability on WhatsApp, or visit to try them on.'

export const storeItems: StoreItem[] = [
  {
    slot: 'store-01',
    category: 'dresses',
    name: 'Fuchsia satin dress',
    description: 'Knee-length fuchsia satin with a sweetheart neckline and sheer puffed sleeves.',
  },
  {
    slot: 'store-02',
    category: 'dresses',
    name: 'Red wrap gown',
    description: 'A floor-length red gown with a wrap V-neckline and sheer sleeves.',
  },
  {
    slot: 'mermaid-01',
    category: 'gowns',
    name: 'Red off-shoulder mermaid gown',
    description: 'Draped off-shoulder bodice, ruffled flowers at the shoulders, a high slit and a sweeping train.',
  },
  {
    slot: 'mermaid-02',
    category: 'gowns',
    name: 'Ombré beaded mermaid gown',
    description: 'Deep purple shading to blush, beaded throughout, with cascading ruffled tiers at the hem.',
  },
  {
    slot: 'mermaid-03',
    category: 'gowns',
    name: 'Wine mermaid gown with cape',
    description: 'Wine-red satin and lace with a high neck, a sheer cape and a hem of fabric roses.',
  },
  {
    slot: 'mermaid-04',
    category: 'gowns',
    name: 'Ivory mermaid gown, gold cape',
    description: 'Ivory bridal mermaid gown with gold embroidery and a sheer gold-edged cape.',
  },
  {
    slot: 'store-03',
    category: 'girls',
    name: 'White tulle girl’s dress',
    description: 'Dotted white tulle with a ruffled neckline and a full skirt, for flower girls and special days.',
  },
  {
    slot: 'store-04',
    category: 'girls',
    name: 'Emerald girls’ dresses',
    description: 'Matching emerald dresses with lace bodices, fringed sleeves and pleated skirts.',
  },
  {
    slot: 'cinderella-01',
    category: 'girls',
    name: 'Cinderella ball gown',
    description: 'Powder-blue satin with a neckline of fabric roses and a full, layered skirt.',
  },
  {
    slot: 'flower-girl-01',
    category: 'girls',
    name: 'Red butterfly gown',
    description: 'A red flower-girl ball gown with a ruffled tulle neckline and a skirt of butterfly appliqués.',
  },
  {
    slot: 'flower-girl-02',
    category: 'girls',
    name: 'White butterfly gown',
    description: 'A white flower-girl gown with a lace bodice, a feathered neckline and butterfly tulle skirt.',
  },
  {
    slot: 'flower-girl-03',
    category: 'girls',
    name: 'Red and gold embroidered gown',
    description: 'Red tulle embroidered with gold leaves, under a ruffled neckline.',
  },
  {
    slot: 'flower-girl-04',
    category: 'girls',
    name: 'Matching pink satin dresses',
    description: 'A pair of pink satin dresses with pearl-beaded bodices, shoulder bows and crystal waistbands.',
  },
]
