import { site } from '../content/site.ts'
import { business, internationalDigits, mapsLink, socialLinks } from './business.ts'

/**
 * schema.org data for search engines, built only from details that are set
 * in src/config/business.ts. Nothing unconfirmed is published.
 *
 * Written into index.html at build time (see vite.config.ts), so crawlers that
 * do not run JavaScript still read it.
 */
export function structuredData({ siteUrl, image }: { siteUrl: string | null; image: string | null }) {
  const phone = internationalDigits(business.phone ?? business.whatsapp)
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: site.name,
    description: 'Bespoke tailoring, bridal party and occasion wear, African fashion, menswear and alterations, made to measure, plus jewellery and accessories.',
  }
  if (siteUrl) data.url = `${siteUrl}/`
  if (image) data.image = image
  if (phone) data.telephone = `+${phone}`
  if (business.email) data.email = business.email
  if (business.address)
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: business.address.join(', '),
      ...(business.city ? { addressLocality: business.city } : {}),
    }
  if (mapsLink) data.hasMap = mapsLink
  if (business.established) data.foundingDate = business.established
  if (socialLinks.length) data.sameAs = socialLinks.map((s) => s.href)
  // "<" escaped so the JSON can never close the <script> it sits in
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
