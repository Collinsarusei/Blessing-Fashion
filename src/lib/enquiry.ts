import { site } from '../content/site'
import { services } from '../content/services'
import { createStore } from './store'

/*
 * The appointment enquiry: fields, validation and the WhatsApp message.
 * Pure functions, so the form component only handles presentation.
 */

export const OTHER_SERVICE = 'Something else'
export const serviceOptions = [...services.map((s) => s.name), OTHER_SERVICE]
export const timeOptions = ['Morning', 'Afternoon', 'Evening', 'Any time'] as const

export type Enquiry = {
  service: string
  name: string
  phone: string
  date: string // yyyy-mm-dd from <input type="date">, or ''
  time: string // one of timeOptions, or ''
  details: string
}

export type Field = keyof Enquiry
export type Errors = Partial<Record<Field, string>>

export const emptyEnquiry: Enquiry = { service: '', name: '', phone: '', date: '', time: '', details: '' }

export const LIMITS = { name: 60, phone: 24, details: 600, detailsMin: 10 } as const

/** Other parts of the page can pre-select a service and send the visitor to the form */
export const enquiryPrefill = createStore<{ service: string; at: number } | null>(null)

// ── Cleaning ───────────────────────────────────────────────────────────────

// Control characters (except newline / tab) never belong in a message
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g

/** One line: no control characters, single spaces */
export const cleanLine = (v: string) => v.replace(CONTROL, '').replace(/\s+/g, ' ').trim()

/** Multi-line: tidy each line, at most one blank line in a row */
export const cleanText = (v: string) =>
  v
    .replace(CONTROL, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

export const phoneDigits = (v: string) => v.replace(/\D/g, '')

// ── Dates ──────────────────────────────────────────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0')
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Earliest and latest bookable dates (local time): today → 18 months ahead */
export function dateRange(now = new Date()) {
  const max = new Date(now.getFullYear(), now.getMonth() + 18, now.getDate())
  return { min: isoDate(now), max: isoDate(max) }
}

function parseDate(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return isoDate(d) === v ? d : null // rejects 2027-02-31
}

/** "2027-03-13" → "Saturday 13 March 2027" */
export function formatDate(v: string) {
  const d = parseDate(v)
  return d ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : v
}

// ── Validation ─────────────────────────────────────────────────────────────

export function validateField(field: Field, e: Enquiry): string | undefined {
  switch (field) {
    case 'service':
      return serviceOptions.includes(e.service) ? undefined : 'Please choose a service.'
    case 'name': {
      const v = cleanLine(e.name)
      if (!v) return 'Please tell us your name.'
      if (v.length < 2) return 'Please enter your full name.'
      if (v.length > LIMITS.name) return `Please keep your name under ${LIMITS.name} characters.`
      if (!/\p{L}/u.test(v)) return 'Please enter your name using letters.'
      return undefined
    }
    case 'phone': {
      const v = e.phone.trim()
      if (!v) return 'Please add a phone number so we can reach you.'
      if (/[^\d\s+().-]/.test(v) || (v.match(/\+/g)?.length ?? 0) > 1 || (v.includes('+') && !v.startsWith('+')))
        return 'Use digits only, for example 07XX XXX XXX or +254 7XX XXX XXX.'
      const n = phoneDigits(v).length
      if (n < 7 || n > 15) return 'That number looks too short or too long. Please check it (add your country code if you are outside Kenya).'
      return undefined
    }
    case 'date': {
      if (!e.date) return undefined // optional
      const d = parseDate(e.date)
      if (!d) return 'Please choose a valid date.'
      const { min, max } = dateRange()
      if (e.date < min) return 'Please choose today or a later date.'
      if (e.date > max) return 'Please choose a date within the next 18 months.'
      return undefined
    }
    case 'time':
      return !e.time || (timeOptions as readonly string[]).includes(e.time) ? undefined : 'Please choose a time of day.'
    case 'details': {
      const v = cleanText(e.details)
      if (!v) return 'Please describe the outfit or alteration you have in mind.'
      if (v.length < LIMITS.detailsMin) return 'A little more detail helps us prepare: a sentence or two is perfect.'
      if (v.length > LIMITS.details) return `Please keep this under ${LIMITS.details} characters. We can talk through the rest.`
      return undefined
    }
  }
}

export const FIELD_ORDER: Field[] = ['service', 'name', 'phone', 'date', 'time', 'details']

export function validate(e: Enquiry): Errors {
  const errors: Errors = {}
  for (const f of FIELD_ORDER) {
    const msg = validateField(f, e)
    if (msg) errors[f] = msg
  }
  return errors
}

// ── Message ────────────────────────────────────────────────────────────────

/** The WhatsApp message (plain text; *asterisks* render as bold in WhatsApp) */
export function buildMessage(e: Enquiry) {
  const when = e.date ? `${formatDate(e.date)}${e.time && e.time !== 'Any time' ? `, ${e.time.toLowerCase()}` : ''}` : 'Flexible'
  const lines = [
    `Hello ${site.wordmark}, I'd like to book an appointment.`,
    '',
    `*Service:* ${e.service}`,
    `*Name:* ${cleanLine(e.name)}`,
    `*Phone:* ${cleanLine(e.phone)}`,
    `*Preferred date:* ${when}`,
  ]
  if (!e.date && e.time && e.time !== 'Any time') lines.push(`*Preferred time:* ${e.time}`)
  lines.push('', '*What I have in mind:*', cleanText(e.details), '', `Sent from the ${site.name} website`)
  return lines.join('\n')
}
