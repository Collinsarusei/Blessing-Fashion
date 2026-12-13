import { existsSync, readFileSync } from 'node:fs'
import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { business, whatsappDigits } from './src/config/business.ts'
import { structuredData } from './src/config/structured-data.ts'
import { heroLeadSizes, heroLeadSlot } from './src/content/hero.ts'
import { llmsTxt, robotsTxt, sitemapXml } from './src/config/robots.ts'
import { site as brand } from './src/content/site.ts'
import { services } from './src/content/services.ts'
import { storeItems } from './src/content/store.ts'
import { jewellery } from './src/content/jewellery.ts'

type Photo = { width: number; height: number; widths: number[] }

/**
 * Client demo build (`npm run build:demo` → dist-demo/): keeps the design-preview
 * images so the client can judge the design before sending photographs. It is
 * hidden from search engines, never canonical, and is deployed on its own
 * (see README → "Client demo link"), never as the public site.
 */
const demo = process.env.VITE_DEMO === '1'
const readJson = <T,>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const readJsonOr = <T,>(path: string, fallback: T): T => (existsSync(new URL(path, import.meta.url)) ? readJson<T>(path) : fallback)

/** Design-preview reference images (src/content/preview-images.json), if enabled and converted */
function previewImages() {
  const cfg = readJson<{ enabled: boolean; slots: Record<string, { file: string }> }>('./src/content/preview-images.json')
  const manifest = readJsonOr<Record<string, Photo>>('./src/content/preview-manifest.json', {})
  const get = (slot: string) => {
    const name = cfg.slots[slot]?.file.replace(/\.[a-z]+$/i, '')
    return cfg.enabled && name && manifest[name] ? { name, ...manifest[name] } : null
  }
  const count = cfg.enabled ? Object.keys(cfg.slots).filter((slot) => get(slot)).length : 0
  return { get, count }
}

/**
 * Preload the three faces used above the fold (hero wordmark, italic tagline,
 * labels) so they arrive with the CSS instead of swapping in later and
 * shifting the layout.
 */
function preloadFonts(patterns: RegExp[]): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_html, ctx) =>
        Object.keys(ctx.bundle ?? {})
          .filter((file) => patterns.some((p) => p.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
            injectTo: 'head' as const,
          })),
    },
  }
}

/**
 * The live address of the site, from (first match wins):
 *  1. the SITE_URL environment variable at build time, e.g. SITE_URL=https://www.example.com npm run build
 *  2. `siteUrl` in src/config/seo.json
 *  3. the production URL Netlify or Vercel provide to their builds
 * Share previews (WhatsApp, Facebook, X) need it: they ignore relative image URLs.
 */
function resolveSiteUrl(configured: string | null): string | null {
  const env = process.env
  const url =
    env.SITE_URL ||
    configured ||
    (env.CONTEXT === 'production' ? env.URL : undefined) ||
    (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined)
  return url ? url.replace(/\/$/, '') : null
}

/**
 * Search & sharing metadata from src/config/seo.json, schema.org data from
 * src/config/business.ts, the hero image preload (client photo if processed,
 * otherwise the placeholder), a no-JavaScript fallback, robots.txt and, once
 * the site URL is known, canonical + sitemap.xml.
 */
function seo(): Plugin {
  const cfg = readJson<{
    siteUrl: string | null
    title: string
    description: string
    shareTitle: string
    shareDescription: string
    shareImage: string
    shareImageAlt: string
    locale: string
  }>('./src/config/seo.json')
  const site = demo ? null : resolveSiteUrl(cfg.siteUrl)
  const abs = (path: string) => (site ? `${site}${path}` : path)

  const preview = previewImages()

  // Same source <Media> will pick for the hero: real photo, design preview, then placeholder
  const heroTag = (): HtmlTagDescriptor | null => {
    const slot = heroLeadSlot
    const photo = readJson<Record<string, Photo>>('./src/content/photo-manifest.json')[slot]
    const placeholder = readJson<Record<string, Photo>>('./src/content/placeholder-manifest.json')[slot]
    const draft = photo ? null : preview.get(slot)
    const srcset = photo
      ? photo.widths.map((w) => `/media/photos/${slot}-${w}.avif ${w}w`)
      : draft
        ? draft.widths.map((w) => `/media/preview/${draft.name}-${w}.webp ${w}w`)
        : placeholder?.widths.map((w) => `/media/placeholders/${slot}-${w}.avif ${w}w`)
    if (!srcset) return null
    return {
      tag: 'link',
      attrs: {
        rel: 'preload',
        as: 'image',
        type: draft ? 'image/webp' : 'image/avif',
        fetchpriority: 'high',
        imagesrcset: srcset.join(', '),
        imagesizes: heroLeadSizes,
      },
      injectTo: 'head',
    }
  }

  return {
    name: 'seo',
    buildStart() {
      if (demo) {
        if (!preview.count) this.warn('Client demo: no design-preview images found. Run `npm run preview-images` first.')
        return
      }
      if (!preview.count)
        this.warn('No client-approved photographs found: run `npm run preview-images`, or check "enabled" in src/content/preview-images.json.')
      if (!site)
        this.warn(
          'No site URL: share previews will have no image and there is no canonical URL or sitemap. ' +
            'Set "siteUrl" in src/config/seo.json, or build with SITE_URL=https://your-domain.',
        )
    },
    transformIndexHtml: () => {
      const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' })
      const tags: HtmlTagDescriptor[] = [
        { tag: 'title', children: cfg.title, injectTo: 'head' },
        meta({ name: 'description', content: cfg.description }),
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: cfg.shareTitle }),
        meta({ property: 'og:locale', content: cfg.locale }),
        meta({ property: 'og:title', content: cfg.shareTitle }),
        meta({ property: 'og:description', content: cfg.shareDescription }),
        meta({ property: 'og:image', content: abs(cfg.shareImage) }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ property: 'og:image:type', content: 'image/jpeg' }),
        meta({ property: 'og:image:alt', content: cfg.shareImageAlt }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        meta({ name: 'twitter:title', content: cfg.shareTitle }),
        meta({ name: 'twitter:description', content: cfg.shareDescription }),
        meta({ name: 'twitter:image', content: abs(cfg.shareImage) }),
        meta({ name: 'twitter:image:alt', content: cfg.shareImageAlt }),
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }, injectTo: 'head' },
      ]
      if (demo) tags.push(meta({ name: 'robots', content: 'noindex, nofollow, noimageindex' }))
      if (site) {
        tags.push(meta({ property: 'og:url', content: `${site}/` }))
        tags.push({ tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' })
      }
      tags.push({
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        children: structuredData({ siteUrl: site, image: site ? abs(cfg.shareImage) : null }),
        injectTo: 'head',
      })
      const hero = heroTag()
      if (hero) tags.push(hero)
      const chat = whatsappDigits ? `<a href="https://wa.me/${whatsappDigits}">chat with us on WhatsApp</a>` : 'contact us on WhatsApp'
      tags.push({
        tag: 'noscript',
        children: `<style>#splash{display:none}</style><p style="padding:2rem;font-family:Georgia,serif;font-size:1.25rem">This website needs JavaScript to display. Please enable it, or ${chat} to book an appointment.</p>`,
        injectTo: 'body-prepend',
      })
      return tags
    },
    generateBundle() {
      if (demo) {
        // Kept out of search results; deployed from dist-demo/ as its own Vercel project
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' })
        this.emitFile({
          type: 'asset',
          fileName: 'vercel.json',
          source: JSON.stringify({ headers: [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noimageindex' }] }] }, null, 2),
        })
        return
      }
      // Search engines and AI crawlers: rules and lists in src/config/robots.ts
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(site) })
      if (site) {
        // The shop's own photographs (store and jewellery), largest JPEG of each, for image search
        const photos = readJson<Record<string, Photo>>('./src/content/photo-manifest.json')
        const images = [...storeItems.map((i) => i.slot), ...jewellery.map((j) => j.slot)]
          .filter((slot) => photos[slot])
          .map((slot) => `/media/photos/${slot}-${Math.max(...photos[slot].widths)}.jpg`)
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(site, images) })
      }
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: llmsTxt({
          name: brand.name,
          summary: `${cfg.description}${business.city ? ` Based in ${business.city}.` : ''}`,
          site,
          services: services.map((s) => ({ name: s.name, summary: s.summary })),
          store: storeItems.map((i) => `${i.name}: ${i.description}`),
          jewellery: jewellery.map((j) => `${j.name}: ${j.description}`),
          contact: [
            business.whatsapp && `WhatsApp: ${business.whatsapp}${whatsappDigits ? ` (https://wa.me/${whatsappDigits})` : ''}`,
            business.phone && `Phone: ${business.phone}`,
            business.email && `Email: ${business.email}`,
            business.address && `Address: ${business.address.join(', ')}`,
          ].filter((x): x is string => Boolean(x)),
        }),
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    seo(),
    preloadFonts([/cormorant-garamond-latin-wght-normal-.*\.woff2$/, /cormorant-garamond-latin-wght-italic-.*\.woff2$/, /inter-latin-opsz-normal-.*\.woff2$/]),
  ],  // One-page site: React + GSAP (ScrollTrigger, SplitText) + Lenis ship as one
  // ~500 kB script (~165 kB gzipped). Warn only if it grows well past that.
  build: { chunkSizeWarningLimit: 560 },
})
