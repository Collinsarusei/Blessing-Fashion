// Generates temporary placeholder images → public/media/placeholders/<id>.jpg
//   • page slots (src/content/media-slots.json): draped-silk textures
//   • portfolio items (src/content/portfolio.json): garments on dress forms
//     in a studio (see placeholder-art.mjs). Clearly not real work.
//
// These are TEMPORARY. They stand in until the client's photographs are
// processed with `npm run photos` (see README → "Replacing placeholders").
//
// Usage: npm run placeholders            (all slots)
//        npm run placeholders look-01    (specific slots)

import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'
import { renderScene } from './placeholder-art.mjs'
import { encodePlaceholders } from './encode-placeholders.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public/media/placeholders')
const slots = JSON.parse(await readFile(path.join(root, 'src/content/media-slots.json'), 'utf8'))
const portfolio = JSON.parse(await readFile(path.join(root, 'src/content/portfolio.json'), 'utf8'))

// [shadow, mid, highlight] per tone, derived from the brand palette
const TONES = {
  ivory: ['#9a8670', '#d9cab4', '#faf5ec'],
  champagne: ['#7a6244', '#c8ad86', '#f3e6cf'],
  sand: ['#4f4335', '#9c8970', '#e2d3bb'],
  rose: ['#5e3f39', '#a8847a', '#ecd8ce'],
  wine: ['#1a0b0c', '#552729', '#ad6d6d'],
  moss: ['#16180f', '#474a32', '#a6a27a'],
  ink: ['#050404', '#241f1a', '#86715a'],
}

// Deterministic PRNG so placeholders are stable between runs
function rng(seedText) {
  let h = 2166136261
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (t) => Math.min(1, Math.max(0, t))

function render(slot, w, h) {
  const r = rng(slot.id)
  const [S, M, H] = (TONES[slot.tone] ?? TONES.sand).map(rgb)
  const angle = ((-28 + r() * 56) * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const unit = Math.max(w, h)

  // A handful of curving folds: sin(freq·u + bend·sin(g·v))
  const folds = Array.from({ length: 3 }, (_, i) => ({
    amp: 1 / (i + 1) ** 1.6,
    freq: ((2 + r() * 2.5) * (i + 1) * Math.PI) / unit,
    phase: r() * Math.PI * 2,
    bend: 0.6 + r() * 1.4,
    g: ((1.2 + r() * 2) * Math.PI) / unit,
    gPhase: r() * Math.PI * 2,
  }))
  const height = (u, v) => {
    let sum = 0
    for (const f of folds) sum += f.amp * Math.sin(f.freq * u + f.phase + f.bend * Math.sin(f.g * v + f.gPhase))
    return sum
  }

  const lightLeft = r() > 0.5
  const buf = Buffer.alloc(w * h * 3)
  const eps = 1.5
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x * cos + y * sin
      const v = -x * sin + y * cos
      const hv = height(u, v)
      const slope = (height(u + eps, v) - height(u - eps, v)) / (2 * eps)
      // Side light across the folds + soft ambient from the fold height
      let t = 0.56 + slope * unit * 0.022 + hv * 0.08
      // Window light falloff and vignette
      const nx = x / w
      const ny = y / h
      t += ((lightLeft ? 1 - nx : nx) * 0.7 + (1 - ny) * 0.3 - 0.5) * 0.22
      const dx = nx - 0.5
      const dy = ny - 0.45
      t -= Math.max(0, Math.sqrt(dx * dx + dy * dy) - 0.38) * 0.75
      t = clamp(t)
      const k = t < 0.5 ? smooth(t * 2) : smooth((t - 0.5) * 2)
      const [a, b] = t < 0.5 ? [S, M] : [M, H]
      const dither = (r() - 0.5) * 3
      const i = (y * w + x) * 3
      buf[i] = a[0] + (b[0] - a[0]) * k + dither
      buf[i + 1] = a[1] + (b[1] - a[1]) * k + dither
      buf[i + 2] = a[2] + (b[2] - a[2]) * k + dither
    }
  }
  return buf
}

function dimensions(slot) {
  const [rw, rh] = slot.ratio.split(':').map(Number)
  const long = slot.size ?? 1400
  return rw >= rh ? [long, Math.round((long * rh) / rw)] : [Math.round((long * rw) / rh), long]
}

await mkdir(outDir, { recursive: true })
const only = process.argv.slice(2)
for (const slot of slots) {
  if (only.length && !only.includes(slot.id)) continue
  const [w, h] = dimensions(slot)
  await sharp(render(slot, w, h), { raw: { width: w, height: h, channels: 3 } })
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toFile(path.join(outDir, `${slot.id}.jpg`))
  console.log(`✓ ${slot.id}.jpg  ${w}×${h}`)
}

// Portfolio placeholders: garments on dress forms
const silk = (tone, w, h, seed) => render({ id: seed, tone }, w, h)
for (const item of portfolio.items) {
  if (only.length && !only.includes(item.photo)) continue
  if (!item.placeholderArt) continue
  const [w, h] = dimensions({ ratio: item.ratio ?? '4:5', size: 1600 })
  const image = await renderScene(item.photo, item.placeholderArt, w, h, silk)
  await image.toFile(path.join(outDir, `${item.photo}.jpg`))
  console.log(`✓ ${item.photo}.jpg  ${w}×${h}  (portfolio)`)
}

// Modern formats + responsive sizes for everything above
await encodePlaceholders()
