// Shared image encoder: responsive AVIF + WebP (+ JPEG) variants of one image.
// Used by `npm run photos` (client photographs) and `npm run placeholders`.

import sharp from 'sharp'

export const WIDTHS = [640, 1024, 1600, 2400]

/**
 * Writes <outDir>/<id>-<width>.<format> for each standard width up to the source width,
 * plus the source width itself, so no resolution is thrown away.
 * @returns {{ width: number, height: number, widths: number[] }}
 */
export async function writeVariants(input, outDir, id, { formats = ['avif', 'webp', 'jpg'], maxWidth = Infinity } = {}) {
  const image = sharp(input).rotate() // respect EXIF orientation
  const { width, height } = await image.metadata()
  const cap = Math.min(width, maxWidth)
  const widths = WIDTHS.filter((w) => w <= cap)
  // Keep the source's own resolution too, unless a standard width is already close to it
  if (!widths.length || cap > widths.at(-1) * 1.15) widths.push(cap)
  for (const w of widths) {
    const resized = image.clone().resize({ width: w })
    await Promise.all(
      formats.map((f) =>
        f === 'avif'
          ? resized.clone().avif({ quality: 52, effort: 4 }).toFile(`${outDir}/${id}-${w}.avif`)
          : f === 'webp'
            ? resized.clone().webp({ quality: 72 }).toFile(`${outDir}/${id}-${w}.webp`)
            : resized.clone().jpeg({ quality: 80, mozjpeg: true, progressive: true }).toFile(`${outDir}/${id}-${w}.jpg`),
      ),
    )
  }
  return { width, height, widths }
}
