import { site } from '../content/site'
import { whatsappDigits } from '../config/business'

/** True once a valid WhatsApp number is set in src/config/business.ts */
export const whatsappReady = whatsappDigits !== null

/**
 * A wa.me link with the message pre-filled. The text is URI-encoded
 * (newlines, emoji, &, #, ? are all safe). Until the business number is
 * configured, WhatsApp opens with the message and asks which chat to send it to.
 */
export function whatsappLink(message?: string) {
  const base = whatsappDigits ? `https://wa.me/${whatsappDigits}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

const hello = `Hello ${site.wordmark}`

export const messages = {
  general: () => `${hello}, I'd like to book an appointment.`,
  service: (service: string) => `${hello}, I'd like to enquire about ${service}.`,
  jewellery: (piece: string) => `${hello}, I'm interested in the ${piece} from your jewellery collection. Is it available?`,
  store: (item: string) => `${hello}, I'm interested in the ${item} from your store. Is it available, and in which sizes?`,
  look: (title: string) => `${hello}, I saw "${title}" in your lookbook and would like something similar made for me.`,
}
