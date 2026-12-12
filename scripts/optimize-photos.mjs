// Turns the client's original photographs into optimised, responsive images.
//
// 1. Put originals in /media-src, named after their slot id or portfolio photo
//    (e.g. media-src/hero-main.jpg, media-src/bridal-gown-01.png).
//    Page slots: src/content/media-slots.json · Portfolio: src/content/portfolio.json
// 2. Run `npm run photos`.
// 3. Every processed slot automatically replaces its placeholder on the site.
//
// Output: public/media/photos/<id>-<width>.{avif,webp,jpg}
//         src/content/photo-manifest.json (read by <Media />)

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'
import { writeVariants } from './image-variants.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'media-src')
const outDir = path.join(root, 'public/media/photos')
const manifestPath = path.join(root, 'src/content/photo-manifest.json')
const EXT = /\.(jpe?g|png|webp|tiff?|avif|heic)$/i

const slots = JSON.parse(await readFile(path.join(root, 'src/content/media-slots.json'), 'utf8'))
const portfolio = JSON.parse(await readFile(path.join(root, 'src/content/portfolio.json'), 'utf8'))
const slotIds = new Set([...slots.map((s) => s.id), ...portfolio.items.map((i) => i.photo)])
const manifest = JSON.parse(await readFile(manifestPath, 'utf8').catch(() => '{}'))

await mkdir(outDir, { recursive: true })
const files = (await readdir(srcDir).catch(() => [])).filter((f) => EXT.test(f))
if (!files.length) console.log('No photos found in /media-src. Nothing to do.')

for (const file of files) {
  const id = file.replace(EXT, '')
  if (!slotIds.has(id)) {
    console.warn(`! ${file}: no slot or portfolio photo named "${id}" (add it to portfolio.json or media-slots.json; skipped)`)
    continue
  }
  const { width, height, widths } = await writeVariants(path.join(srcDir, file), outDir, id)
  const image = sharp(path.join(srcDir, file)).rotate()
  // Tiny blurred preview shown while the real image loads
  const lqip = await image.clone().resize({ width: 24 }).blur(1.2).jpeg({ quality: 50 }).toBuffer()
  manifest[id] = { width, height, widths, lqip: `data:image/jpeg;base64,${lqip.toString('base64')}` }
  console.log(`✓ ${id}  ${width}×${height} → ${widths.join(', ')}`)
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n')

// Reminder of portfolio entries still showing a placeholder
const waiting = portfolio.items.filter((i) => !manifest[i.photo]).map((i) => i.photo)
if (waiting.length) console.log(`\nPortfolio photos still on placeholders (${waiting.length}): ${waiting.join(', ')}`)
