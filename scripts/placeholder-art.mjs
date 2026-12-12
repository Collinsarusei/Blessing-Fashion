// Placeholder "studio" scenes for the portfolio: stylised garments on atelier
// dress forms against a paper backdrop. They read as fashion while being
// unmistakably NOT photographs of real work (and each carries a visible
// PLACEHOLDER tag on the site).
//
// Garment shapes are drawn in a 100 × 150 figure space (x: 0–100, y: 0–150,
// floor at y ≈ 146) and placed/zoomed into the scene.

import sharp from 'sharp'

const BACKDROPS = {
  linen: ['#efe7da', '#ddd0bc', '#c9b9a0'],
  ivory: ['#f4efe7', '#e8dfd0', '#d3c5ae'],
  sand: ['#e4d6bf', '#cdbb9f', '#b29e80'],
  rose: ['#eedfd6', '#dbc5ba', '#c3a597'],
  sage: ['#e6e5d7', '#cfcdb8', '#b2b095'],
  charcoal: ['#3b3531', '#27231f', '#181513'],
}

const PATTERNS = {
  ankara: { bg: '#a2482a', ring: '#d4a017', core: '#26355e', dot: '#f3e6cf', corner: '#1f6f6b' },
  'ankara-indigo': { bg: '#1d2a4d', ring: '#c9862f', core: '#f0e2c4', dot: '#8c2f1f', corner: '#b5532c' },
}

// ── Garments (figure space) ────────────────────────────────────────────────
const SHAPES = {
  gown: {
    hem: 146,
    parts: [
      'M36 28 C42 25 46 26.5 50 30 C54 26.5 58 25 64 28 C63.2 36 61.6 44 60.5 50.5 C70 72 86 112 92 145 C70 150.5 30 150.5 8 145 C14 112 30 72 39.5 50.5 C38.4 44 36.8 36 36 28 Z',
    ],
  },
  dress: {
    hem: 117,
    parts: [
      'M35 22 C39 20 42 19.5 44 19.5 C46 24 54 24 56 19.5 C58 19.5 61 20 65 22 L70.5 31 L64.5 34.5 C63.8 40 62.6 45 61.5 50 C68 70 74 92 77 116 C60 119.5 40 119.5 23 116 C26 92 32 70 38.5 50 C37.4 45 36.2 40 35.5 34.5 L29.5 31 Z',
    ],
  },
  column: {
    hem: 146,
    parts: [
      'M38 26.5 C44 24.5 47 26 50 28 C53 26 56 24.5 62 26.5 C61.6 35 60.4 43 59.4 50 C60.6 72 61.4 100 65 146 C56 148.5 44 148.5 35 146 C38.6 100 39.4 72 40.6 50 C39.6 43 38.4 35 38 26.5 Z',
    ],
  },
  peplum: {
    hem: 134,
    parts: [
      'M38.5 59.5 C38.6 85 40.4 112 42.5 133 C47.5 134.5 52.5 134.5 57.5 133 C59.6 112 61.4 85 61.5 59.5 Z',
      'M40 21 C34 15.5 25 18 24.5 26.5 C24.2 33 30 37 36 34 L38.6 48 C33 51 29.5 56 29 61 C36 58.5 43 58 50 58 C57 58 64 58.5 71 61 C70.5 56 67 51 61.4 48 L64 34 C70 37 75.8 33 75.5 26.5 C75 18 66 15.5 60 21 C56 25 44 25 40 21 Z',
    ],
  },
  set: {
    hem: 144,
    parts: [
      { d: 'M35 64 L65 64 L71 143 L55 143 L50 88 L45 143 L29 143 Z', second: true },
      'M33 21 L43 18 L50 23.5 L57 18 L67 21 L76.5 43.5 L69.5 46.5 L65.5 37 L66 67 C56 68.5 44 68.5 34 67 L34.5 37 L30.5 46.5 L23.5 43.5 Z',
    ],
  },
  alteration: {
    hem: 101.5,
    parts: [
      'M37 24 C43 22 46 27 50 27 C54 27 57 22 63 24 C62.8 33 61.8 42 61 50 C62.4 66 63.6 84 65 101 C55 103 45 103 35 101 C36.4 84 37.6 66 39 50 C38.2 42 37.2 33 37 24 Z',
    ],
    // Measuring tape over the shoulders, a chalk line and pins along the new hem
    overlay: `
      <path d="M45.5 19.5 C40 30 37.6 46 38.6 72 M54.5 19.5 C60 30 62.4 44 61.4 64" fill="none" stroke="#d8b867" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M45.5 19.5 C40 30 37.6 46 38.6 72 M54.5 19.5 C60 30 62.4 44 61.4 64" fill="none" stroke="#5c4a2c" stroke-width="2.4" stroke-dasharray="0.25 1.75" opacity="0.7"/>
      <path d="M35.6 93 L64.4 93" stroke="#fbf7ef" stroke-width="0.55" stroke-dasharray="2 1.3" opacity="0.9"/>
      ${[37.5, 43.5, 50, 56.5, 62.5].map((x, i) => `<line x1="${x}" y1="${92.2 + (i % 2) * 0.5}" x2="${x + 1.6}" y2="${95.4 + (i % 2) * 0.5}" stroke="#bfb8ae" stroke-width="0.35"/><circle cx="${x}" cy="${92.2 + (i % 2) * 0.5}" r="0.75" fill="${i % 2 ? '#a33a2c' : '#e9e4dc'}"/>`).join('')}`,
  },
}

function mannequin(dark) {
  const form = dark ? '#b9a88d' : '#2e2925'
  const wood = dark ? '#8a6a4a' : '#6b4f36'
  return `
    <path d="M35.5 30 C36 23 41 19.5 45.5 18.6 L54.5 18.6 C59 19.5 64 23 64.5 30 C64.2 38 62.4 45 60.8 51 C61.8 56 62.2 60 61.8 64 L38.2 64 C37.8 60 38.2 56 39.2 51 C37.6 45 35.8 38 35.5 30 Z" fill="${form}"/>
    <path d="M46 10.5 L54 10.5 L54.6 19 L45.4 19 Z" fill="${form}"/>
    <ellipse cx="50" cy="10.5" rx="7.5" ry="2.6" fill="${wood}"/>
    <circle cx="50" cy="7.6" r="1.6" fill="${wood}"/>`
}

function stand(hem, dark) {
  if (hem > 138) return ''
  const wood = dark ? '#8a6a4a' : '#5e4530'
  return `
    <rect x="49.2" y="${hem}" width="1.6" height="${143 - hem}" fill="${wood}"/>
    <path d="M50 143 L36 148.5 M50 143 L64 148.5 M50 143 L50 149" stroke="${wood}" stroke-width="1.3" stroke-linecap="round"/>`
}

const pngUri = async (raw, w, h) =>
  `data:image/png;base64,${(await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).png({ compressionLevel: 6 }).toBuffer()).toString('base64')}`

/**
 * @param spec   placeholderArt from portfolio.json
 * @param silk   (tone, w, h, seed) → raw RGB buffer of draped-silk shading
 */
export async function renderScene(id, spec, W, H, silk) {
  const back = BACKDROPS[spec.backdrop] ?? BACKDROPS.linen
  const dark = spec.backdrop === 'charcoal'
  const figures = spec.figures?.length ? spec.figures : ['dress']
  const zoom = spec.zoom ?? 1
  const [fx, fy] = spec.focus ?? [50, 75]

  // Figure placement
  const n = figures.length
  const s = Math.min((H * 0.84) / 150, (W / (n * 100)) * 1.05)
  const top = H * 0.08
  const placements = figures.map((shape, i) => {
    if (zoom > 1) return { shape, t: `translate(${W / 2} ${H / 2}) scale(${s * zoom}) translate(${-fx} ${-fy})`, k: s * zoom }
    const cx = (W * (i + 1)) / (n + 1) + (n > 1 ? (i - (n - 1) / 2) * W * 0.02 : 0)
    return { shape, t: `translate(${cx} ${top}) scale(${s}) translate(-50 0)`, k: s, cx }
  })
  const floorY = zoom > 1 ? H * 2 : top + 146 * s

  // Fabric textures (rendered at half size; the folds are soft anyway)
  const tw = Math.round(W / 2)
  const th = Math.round(H / 2)
  const fabrics = new Map()
  const fabricUri = async (tone) => {
    if (!fabrics.has(tone)) fabrics.set(tone, await pngUri(silk(tone, tw, th, `${id}:${tone}`), tw, th))
    return fabrics.get(tone)
  }

  const defs = []
  const body = []
  let clipN = 0

  for (const [fi, p] of placements.entries()) {
    const shape = SHAPES[p.shape] ?? SHAPES.dress
    // In a group, alternate the main fabric with fabric2 for variety
    const mainFabric = n > 1 && fi % 2 === 1 && spec.fabric2 && p.shape !== 'set' ? spec.fabric2 : spec.fabric
    const g = []
    // Volume shading follows this figure (lit from the upper left, turning away on the right)
    defs.push(`<linearGradient id="vol${fi}" gradientUnits="userSpaceOnUse" gradientTransform="${p.t}" x1="22" y1="0" x2="82" y2="18">
      <stop offset="0" stop-color="#fff" stop-opacity="0.12"/>
      <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.78" stop-color="#000" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.34"/>
    </linearGradient>`)

    // Floor shadow
    if (zoom === 1) {
      body.push(`<ellipse cx="${p.cx}" cy="${floorY}" rx="${30 * p.k}" ry="${3 * p.k}" fill="#000" opacity="${dark ? 0.5 : 0.28}" filter="url(#soft)"/>`)
    }
    g.push(`<g transform="${p.t}">${mannequin(dark)}${stand(shape.hem, dark)}</g>`)

    for (const part of shape.parts) {
      const d = typeof part === 'string' ? part : part.d
      const fabric = typeof part === 'object' && part.second ? spec.fabric2 ?? 'ink' : mainFabric
      const clip = `c${clipN++}`
      defs.push(`<clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><path transform="${p.t}" d="${d}"/></clipPath>`)
      const pattern = PATTERNS[fabric]
      if (pattern) {
        const pid = `p${clip}`
        defs.push(`<pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="${p.t}">
          <rect width="12" height="12" fill="${pattern.bg}"/>
          <circle cx="6" cy="6" r="4.2" fill="${pattern.ring}"/>
          <circle cx="6" cy="6" r="2.3" fill="${pattern.core}"/>
          <circle cx="6" cy="6" r="0.9" fill="${pattern.dot}"/>
          ${[[0, 0], [12, 0], [0, 12], [12, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${pattern.corner}"/>`).join('')}
          <path d="M6 -1.2 L7.2 0 L6 1.2 L4.8 0 Z M6 10.8 L7.2 12 L6 13.2 L4.8 12 Z M-1.2 6 L0 4.8 L1.2 6 L0 7.2 Z M10.8 6 L12 4.8 L13.2 6 L12 7.2 Z" fill="${pattern.dot}"/>
        </pattern>`)
        g.push(`<rect width="${W}" height="${H}" fill="url(#${pid})" clip-path="url(#${clip})"/>`)
        g.push(`<image href="${await fabricUri('sand')}" width="${W}" height="${H}" preserveAspectRatio="none" opacity="0.38" clip-path="url(#${clip})"/>`)
      } else {
        g.push(`<image href="${await fabricUri(fabric)}" width="${W}" height="${H}" preserveAspectRatio="none" clip-path="url(#${clip})"/>`)
      }
      // Volume: darker at the turning edges, lit from the upper left
      g.push(`<rect width="${W}" height="${H}" fill="url(#vol${fi})" clip-path="url(#${clip})"/>`)
    }
    if (shape.overlay) g.push(`<g transform="${p.t}">${shape.overlay}</g>`)
    body.push(...g)
  }

  const floorFrac = Math.min(0.99, floorY / H)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${back[0]}"/>
      <stop offset="${Math.max(0, floorFrac - 0.04)}" stop-color="${back[1]}"/>
      <stop offset="${floorFrac}" stop-color="${back[1]}"/>
      <stop offset="1" stop-color="${back[2]}"/>
    </linearGradient>
    <radialGradient id="window" cx="22%" cy="16%" r="80%">
      <stop offset="0" stop-color="#fffaf0" stop-opacity="${dark ? 0.12 : 0.4}"/>
      <stop offset="0.6" stop-color="#fffaf0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="45%" r="78%">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${dark ? 0.5 : 0.3}"/>
    </radialGradient>
    <filter id="soft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="${Math.max(4, W / 90)}"/></filter>
    ${defs.join('\n')}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  ${body.join('\n')}
  <rect width="${W}" height="${H}" fill="url(#window)"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true, progressive: true })
}
