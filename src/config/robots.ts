// robots.txt, sitemap.xml and llms.txt: what search engines and AI crawlers may
// read, and where to find it. vite.config.ts writes all three into dist/ at
// build time (the client demo build stays noindex and skips them).
//
// The sitemap and the "Sitemap:" line need the site's absolute address: set
// siteUrl in src/config/seo.json, or build with SITE_URL=…; on Vercel the
// production address is picked up automatically.

/**
 * Crawlers that train AI models on site content (as opposed to answering a
 * user's question or showing the site in search results). Allowed by default
 * so the business can be found and described by AI assistants; set to false
 * to block them while keeping search engines and AI search/answer bots.
 */
export const allowAiTraining = true

/** Search engines. Always allowed. */
export const searchBots = ['Googlebot', 'Googlebot-Image', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot', 'Baiduspider']

/** AI search and answer bots: fetch pages to answer a user or cite the site. Always allowed. */
export const aiSearchBots = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'DuckAssistBot',
  'MistralAI-User',
]

/** AI training crawlers. Allowed only while allowAiTraining is true. */
export const aiTrainingBots = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'Bytespider',
  'cohere-ai',
]

/** Paths no crawler needs. The site is one public page, so this stays short. */
const disallow: string[] = []

const group = (agents: string[], allow: boolean) =>
  agents.map((a) => `User-agent: ${a}`).join('\n') + '\n' + (allow ? 'Allow: /' : 'Disallow: /') + '\n'

export function robotsTxt(site: string | null): string {
  const lines = [
    '# Blessing Fashions and Tailoring',
    '# Search engines and AI assistants are welcome to read and cite this site.',
    '',
    group(searchBots, true),
    group(aiSearchBots, true),
    group(aiTrainingBots, allowAiTraining),
    'User-agent: *',
    'Allow: /',
    ...disallow.map((p) => `Disallow: ${p}`),
    '',
  ]
  if (site) lines.push(`Sitemap: ${site}/sitemap.xml`, '')
  return lines.join('\n')
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * One URL (the site is a single page; #sections are not separate URLs), with
 * the shop's own photographs listed so they can appear in image search.
 */
export function sitemapXml(site: string, images: string[], lastmod = new Date().toISOString().slice(0, 10)): string {
  const imgs = images.map((src) => `    <image:image><image:loc>${xml(site + src)}</image:loc></image:image>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${xml(site)}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${imgs}
  </url>
</urlset>
`
}

/**
 * llms.txt (https://llmstxt.org): a plain summary of the business for AI
 * assistants, built from the site's own content so it never drifts from it.
 */
export function llmsTxt(o: {
  name: string
  summary: string
  site: string | null
  services: { name: string; summary: string }[]
  store: string[]
  jewellery: string[]
  contact: string[]
}): string {
  const link = (anchor: string) => (o.site ? `${o.site}/#${anchor}` : `/#${anchor}`)
  return `# ${o.name}

> ${o.summary}

## Services

${o.services.map((s) => `- ${s.name}: ${s.summary}`).join('\n')}

## Pages

- [Services](${link('services')}): what the atelier makes and alters
- [Lookbook](${link('collection')}): bridal, occasion, African fashion, menswear and custom pieces
- [Our Store](${link('store')}): ready-made dresses and flower-girl gowns
- [Jewellery](${link('jewellery')}): necklaces, bracelets, earrings and sets
- [Book](${link('book')}): enquiries and appointments by WhatsApp

## In the store

${o.store.map((s) => `- ${s}`).join('\n')}

## Jewellery

${o.jewellery.map((s) => `- ${s}`).join('\n')}

## Contact

${o.contact.map((s) => `- ${s}`).join('\n')}
`
}
