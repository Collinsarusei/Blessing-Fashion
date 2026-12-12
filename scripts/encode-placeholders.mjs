// Encodes every placeholder JPEG in public/media/placeholders into responsive
// AVIF + WebP variants and writes src/content/placeholder-manifest.json,
// which <Media> uses to serve them with srcset. The original JPEG stays as the
// fallback for browsers without AVIF/WebP.
//
// Runs automatically at the end of `npm run placeholders`; can also be run alone.

import { readdir, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { writeVariants } from './image-variants.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'public/media/placeholders')
const manifestPath = path.join(root, 'src/content/placeholder-manifest.json')

export async function encodePlaceholders() {
  const files = await readdir(dir)
  // Clear old variants first so removed placeholders leave nothing behind
  const variant = /-(640|1024|1600|2400)\.(avif|webp|jpg)$/
  await Promise.all(files.filter((f) => variant.test(f)).map((f) => rm(path.join(dir, f))))
  const sources = files.filter((f) => /^[a-z0-9-]+\.jpg$/.test(f) && !variant.test(f))
  const manifest = {}
  for (const file of sources) {
    const id = file.replace(/\.jpg$/, '')
    // Placeholders are temporary: two formats, no larger than 1600px
    manifest[id] = await writeVariants(path.join(dir, file), dir, id, { formats: ['avif', 'webp'], maxWidth: 1600 })
  }
  await writeFile(manifestPath, JSON.stringify(manifest) + '\n')
  console.log(`✓ encoded ${sources.length} placeholders → AVIF + WebP`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await encodePlaceholders()
