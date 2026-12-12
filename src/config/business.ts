/**
 * ────────────────────────────────────────────────────────────────────────────
 *  BUSINESS DETAILS: the one file to edit for contact information.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  Every value starts as `null` (not yet provided). The site shows only what is
 *  filled in here and never invents a number, address, account or opening hours.
 *  While `showSetupHints` is true, each missing detail appears on the page as a
 *  small dashed "Not set" marker, and every image that is not a real client
 *  photograph carries a PLACEHOLDER tag, so nothing is forgotten. With it off,
 *  missing details are simply left out and the page reads as finished.
 *
 *  Phone numbers: international format ("+254 7XX XXX XXX") or local format
 *  ("07XX XXX XXX"); local numbers get `countryCode` added automatically.
 *  Spaces are fine. The site cleans the number up for links.
 */

export type Hours = { days: string; time: string }

export const business = {
  /** Country calling code used for local-format numbers (Kenya) */
  countryCode: '254',

  /** The WhatsApp Business number that receives enquiries */
  whatsapp: '+254 721 442 222' as string | null,

  /** Optional ordinary phone line (can be the same as WhatsApp) */
  phone: null as string | null,
  email: null as string | null,

  /** Studio address, one line per entry, e.g. ["Street and number", "Area", "City"] */
  address: null as string[] | null,
  city: null as string | null,
  /** Optional: a Google Maps share link. If empty, one is built from the address. */
  mapsUrl: null as string | null,
  /** e.g. "Visits by appointment only" */
  visitNote: null as string | null,

  /** e.g. [{ days: "Monday – Friday", time: "9:00 – 17:00" }] */
  hours: null as Hours[] | null,

  /** Only promise a reply time you can keep, e.g. "We usually reply the same day." */
  replyTime: null as string | null,

  /** Year the business started, e.g. "2015". Also shows "years at the cutting table". */
  established: null as string | null,

  /** Founder's name, shown with their portrait and signature */
  founder: null as string | null,
  founderRole: 'Founder & Head Tailor',

  /** A real, countable figure only, e.g. 800 (shown as "800+ garments made by hand") */
  garmentsMade: null as number | null,

  /** Full profile URLs, e.g. "https://www.instagram.com/<handle>" */
  socials: {
    instagram: null as string | null,
    tiktok: null as string | null,
    facebook: null as string | null,
    pinterest: null as string | null,
    youtube: null as string | null,
  },

  /**
   * Counting enquiries. WhatsApp never tells a website whether a message was
   * sent, but the site can count visitors who open WhatsApp with an enquiry.
   * Set ONE of these to start counting (each needs a free or paid account):
   *  - plausibleDomain: your site's domain registered at plausible.io (cookieless, no consent banner needed)
   *  - ga4Id: a Google Analytics 4 measurement ID, "G-XXXXXXX" (may require a cookie consent notice)
   */
  analytics: {
    plausibleDomain: null as string | null,
    ga4Id: null as string | null,
  },

  /** Review markers: dashed "Not set" for missing details and PLACEHOLDER tags on stand-in images */
  showSetupHints: false,
}

// ── Helpers (no need to edit below) ─────────────────────────────────────────

/**
 * Digits only, international format, or null if unusable:
 * "+254 743 299 688" → "254743299688", "0743 299 688" → "254743299688" (via countryCode)
 */
export function internationalDigits(value: string | null): string | null {
  if (!value) return null
  let digits = value.replace(/[^\d+]/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.startsWith('0') && business.countryCode) digits = business.countryCode + digits.slice(1)
  digits = digits.replace(/\+/g, '')
  return /^\d{8,15}$/.test(digits) ? digits : null
}

export const whatsappDigits = internationalDigits(business.whatsapp)

if (import.meta.env?.DEV && business.whatsapp && !whatsappDigits) {
  console.warn(`business.ts: WhatsApp number "${business.whatsapp}" is not a valid international number (8–15 digits).`)
}

const SOCIAL_LABELS: Record<keyof typeof business.socials, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  facebook: 'Facebook',
  pinterest: 'Pinterest',
  youtube: 'YouTube',
}

/** Social profiles that have been configured, in display order */
export const socialLinks = (Object.keys(business.socials) as (keyof typeof business.socials)[])
  .filter((k) => business.socials[k])
  .map((k) => ({ id: k, label: SOCIAL_LABELS[k], href: business.socials[k] as string }))

/** A Google Maps link for the studio (configured link, or a search for the address) */
export const mapsLink =
  business.mapsUrl ??
  (business.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address.join(', '))}`
    : null)

export const directionsLink = business.address
  ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(business.address.join(', '))}`
  : null

export const telLink = (value: string | null) => {
  const digits = internationalDigits(value)
  return digits ? `tel:+${digits}` : null
}
