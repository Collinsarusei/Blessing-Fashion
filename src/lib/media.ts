import slotsJson from '../content/media-slots.json'
import manifestJson from '../content/photo-manifest.json'
import portfolioJson from '../content/portfolio.json'
import placeholderManifestJson from '../content/placeholder-manifest.json'
// Named imports: only these fields are bundled, not the notes in the file
import { enabled as previewEnabled, slots as previewSlots } from '../content/preview-images.json'

// Converted design-preview images (`npm run preview-images`). The manifest is
// git-ignored, so it is read with a glob: when it is absent this is simply {}.
const previewManifest = Object.values(
  import.meta.glob<Record<string, Photo>>('../content/preview-manifest.json', { eager: true, import: 'default' }),
)[0] ?? {}

export type MediaSlot = {
  id: string
  ratio: string
  tone: string
  alt: string
  brief: string
  size?: number
  /** Focal point kept by the crop (CSS object-position), e.g. "50% 35%" */
  position?: string
}

export type Photo = { width: number; height: number; widths: number[]; lqip?: string }

const manifest = manifestJson as Record<string, Photo>
const placeholderManifest = placeholderManifestJson as Record<string, Photo>
const slots = new Map((slotsJson as MediaSlot[]).map((s) => [s.id, s]))

// Portfolio photographs are slots too, so <Media>, the placeholder generator
// and `npm run photos` all work with them. A processed photo's own
// proportions win over the ratio written in portfolio.json.
// While a design-preview image stands in, its proportions are used the same way.
for (const item of portfolioJson.items as Array<{ photo: string; title: string; description?: string; ratio?: string; alt?: string }>) {
  const photo = manifest[item.photo] ?? getPreview(item.photo)
  slots.set(item.photo, {
    id: item.photo,
    ratio: photo ? `${photo.width}:${photo.height}` : (item.ratio ?? '4:5'),
    tone: 'linen',
    alt: item.alt ?? item.title,
    brief: item.description ?? item.title,
  })
}

export const PHOTO_WIDTHS = [640, 1024, 1600, 2400]

export function getSlot(id: string): MediaSlot {
  const slot = slots.get(id)
  if (!slot) throw new Error(`Unknown media slot "${id}". Add it to src/content/media-slots.json`)
  return slot
}

/** Real processed photograph for a slot, or null while the placeholder is in use. */
export function getPhoto(id: string): Photo | null {
  return manifest[id] ?? null
}

/**
 * DESIGN PREVIEW: a reference image standing in for the generated placeholder
 * (src/content/preview-images.json). Not the business's work: it keeps the
 * PLACEHOLDER label, and a real photo always wins over it.
 */
type PreviewEntry = { file: string; position?: string; alt: string; title?: string; description?: string }
/** `title` / `description` caption a lookbook look while its preview image is shown */
export type Preview = Photo & Omit<PreviewEntry, 'file'> & { name: string }

export function getPreview(id: string): Preview | null {
  if (!previewEnabled) return null
  const entry = (previewSlots as Record<string, PreviewEntry | undefined>)[id]
  if (!entry) return null
  const { file, ...copy } = entry
  const name = file.replace(/\.[a-z]+$/i, '')
  const meta = previewManifest[name]
  return meta ? { ...meta, ...copy, name } : null
}

export const previewSrcSet = (p: Preview) => p.widths.map((w) => `/media/preview/${p.name}-${w}.webp ${w}w`).join(', ')
/** Fallback src: the variant nearest 1024px wide */
export const previewSrc = (p: Preview) =>
  `/media/preview/${p.name}-${p.widths.reduce((a, b) => (Math.abs(b - 1024) < Math.abs(a - 1024) ? b : a))}.webp`

/** Encoded variants of the generated placeholder (AVIF/WebP), if any */
export function getPlaceholder(id: string): Photo | null {
  return placeholderManifest[id] ?? null
}

export const placeholderSrc = (id: string) => `/media/placeholders/${id}.jpg`

export function srcSet(id: string, photo: Photo, format: 'avif' | 'webp' | 'jpg', dir: 'photos' | 'placeholders' = 'photos') {
  return photo.widths.map((w) => `/media/${dir}/${id}-${w}.${format} ${w}w`).join(', ')
}

/** "4:5" → "4 / 5" for CSS aspect-ratio */
export const cssRatio = (ratio: string) => ratio.replace(':', ' / ')
