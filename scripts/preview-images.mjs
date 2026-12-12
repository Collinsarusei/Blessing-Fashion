// DESIGN PREVIEW: converts the reference images in /inspiration to responsive
// WebP so they can stand in for the generated placeholders while the design is
// reviewed. They are not Blessing's work and must not be published: see
// src/content/preview-images.json and README → "Design preview images".
//
// Usage: npm run preview-images
//
// Output: public/media/preview/<name>-<width>.webp  (git-ignored)
//         src/content/preview-manifest.json          (git-ignored, read by <Media />)
//
// Quality: never upscaled. Each image gets the standard widths below its own
// width, plus its full original width, at WebP quality 82.

import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const config = JSON.parse(await readFile(path.join(root, 'src/content/preview-images.json'), 'utf8'))
const srcDir = path.join(root, config.source)
const outDir = path.join(root, 'public/media/preview')
const manifestPath = path.join(root, 'src/content/preview-manifest.json')
const EXT = /\.(jpe?g|png|webp|tiff?|avif)$/i
const WIDTHS = [320, 640, 1024, 1600, 2400]

// Start clean so removed images leave nothing behind
// Empty the folder but keep the folder itself: a running dev server watches it,
// and deleting and recreating it leaves Vite serving index.html for every image
await mkdir(outDir, { recursive: true })
await Promise.all((await readdir(outDir)).map((f) => rm(path.join(outDir, f), { force: true })))

const files = (await readdir(srcDir).catch(() => [])).filter((f) => EXT.test(f)).sort()
if (!files.length) console.log(`No images found in /${config.source}. Nothing to do.`)

const manifest = {}
let bytes = 0
let sourceBytes = 0
for (const file of files) {
  const name = file.replace(EXT, '')
  const input = path.join(srcDir, file)
  const image = sharp(input).rotate() // respect EXIF orientation
  const { width, height } = await image.metadata()
  sourceBytes += (await readFile(input)).length
  const widths = WIDTHS.filter((w) => w < width)
  widths.push(width) // the original size, so nothing is lost
  for (const w of widths) {
    const info = await image
      .clone()
      .resize({ width: w })
      .webp({ quality: 82, effort: 5, smartSubsample: true })
      .toFile(path.join(outDir, `${name}-${w}.webp`))
    bytes += info.size
  }
  // Tiny blurred preview painted behind the image while it loads
  const lqip = await image.clone().resize({ width: 16 }).blur(0.8).webp({ quality: 30 }).toBuffer()
  manifest[name] = { width, height, widths, lqip: `data:image/webp;base64,${lqip.toString('base64')}` }
  console.log(`✓ ${file.padEnd(20)} ${width}×${height} → ${widths.join(', ')}`)
}

// Check the slot mapping against what was converted
const used = new Set()
for (const [slot, entry] of Object.entries(config.slots)) {
  const name = entry.file.replace(EXT, '')
  if (!manifest[name]) console.warn(`! ${slot}: "${entry.file}" not found in /${config.source}`)
  if (used.has(name)) console.warn(`! ${slot}: "${entry.file}" is already used by another slot`)
  used.add(name)
}

// The site bundles this file: only the images a slot actually uses
const inUse = Object.fromEntries(Object.entries(manifest).filter(([name]) => used.has(name)))
await writeFile(manifestPath, JSON.stringify(inUse) + '\n')
const unused = Object.keys(manifest).filter((n) => !used.has(n))
console.log(`\n${files.length} images → WebP: ${(sourceBytes / 1e6).toFixed(1)} MB of originals, ${(bytes / 1e6).toFixed(1)} MB across all sizes`)
console.log(`${used.size} in use${unused.length ? `, ${unused.length} spare: ${unused.join(', ')}` : ''}`)
console.log(config.enabled ? '\nDesign preview is ON. Turn it off before launch (enabled: false).' : '\nDesign preview is OFF (enabled: false).')
