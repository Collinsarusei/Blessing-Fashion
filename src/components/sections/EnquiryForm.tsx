import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ScrollTrigger } from '../../lib/gsap'
import { track } from '../../lib/analytics'
import { cn } from '../../lib/cn'
import { business } from '../../config/business'
import { whatsappLink, whatsappReady } from '../../lib/whatsapp'
import {
  buildMessage,
  dateRange,
  emptyEnquiry,
  enquiryPrefill,
  FIELD_ORDER,
  formatDate,
  LIMITS,
  serviceOptions,
  timeOptions,
  validate,
  validateField,
  type Enquiry,
  type Errors,
  type Field,
} from '../../lib/enquiry'
import { useScroll } from '../../providers/SmoothScroll'
import { Button } from '../ui/Button'
import { SetupHint } from '../ui/SetupHint'
import { WhatsApp } from '../ui/Icons'

const DRAFT_KEY = 'blessing:enquiry-draft'

function loadDraft(): Enquiry {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (raw) return { ...emptyEnquiry, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable or corrupt: start fresh */
  }
  return emptyEnquiry
}

const LABELS: Record<Field, string> = {
  service: 'Service',
  name: 'Your name',
  phone: 'Phone number',
  date: 'Preferred appointment date',
  time: 'Preferred time of day',
  details: 'Your outfit or tailoring request',
}

const field =
  'w-full rounded-none border-0 border-b border-ivory/30 bg-transparent px-0 py-3 text-[1.0625rem] text-ivory placeholder:text-ivory/35 transition-colors focus:border-gold focus:outline-none [color-scheme:dark] aria-[invalid=true]:border-error'

function chip(on: boolean) {
  return cn(
    'inline-flex min-h-11 items-center rounded-full border px-4 text-caption transition-colors duration-300 sm:px-5',
    'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold',
    on ? 'border-gold bg-gold text-ink' : 'border-ivory/25 text-ivory/80 hover:border-ivory',
  )
}

/**
 * Appointment enquiry → a structured WhatsApp message.
 * Validates as you go (after a field is first left), explains every error in
 * words, keeps a draft for the session, and confirms clearly what happens next.
 */
export function EnquiryForm() {
  const uid = useId()
  const fid = (f: Field) => `${uid}-${f}`
  const [values, setValues] = useState<Enquiry>(loadDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [attempted, setAttempted] = useState(false)
  const [sent, setSent] = useState<{ message: string; url: string; enquiry: Enquiry } | null>(null)
  const [copied, setCopied] = useState(false)
  const started = useRef(false)
  const summary = useRef<HTMLDivElement>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const prefill = enquiryPrefill.use()
  const range = useMemo(() => dateRange(), [])
  const { scrollTo } = useScroll()

  // Keep a draft for this browser session (survives a trip to WhatsApp and back)
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values))
    } catch {
      /* not essential */
    }
  }, [values])

  // A "Book this service" button elsewhere pre-selects the service
  useEffect(() => {
    if (!prefill) return
    setSent(null)
    setValues((v) => ({ ...v, service: prefill.service }))
    setErrors((e) => ({ ...e, service: undefined }))
  }, [prefill])

  // The section changes height between form and confirmation (not on first render)
  const shownOnce = useRef(false)
  useEffect(() => {
    if (!shownOnce.current) {
      shownOnce.current = true
      return
    }
    ScrollTrigger.refresh()
    if (sent) {
      confirmation.current?.focus({ preventScroll: true })
      if (confirmation.current && confirmation.current.getBoundingClientRect().top < 0) scrollTo(confirmation.current, { offset: -96 })
    }
  }, [sent, scrollTo])

  const update = (f: Field, v: string, validateNow = false) => {
    if (!started.current) {
      started.current = true
      track('Enquiry started')
    }
    const next = { ...values, [f]: v }
    setValues(next)
    if (validateNow || touched[f] || attempted || errors[f]) setErrors((e) => ({ ...e, [f]: validateField(f, next) }))
    if (validateNow) setTouched((t) => ({ ...t, [f]: true }))
  }
  const leave = (f: Field) => {
    setTouched((t) => ({ ...t, [f]: true }))
    setErrors((e) => ({ ...e, [f]: validateField(f, values) }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    setAttempted(true)
    if (FIELD_ORDER.some((f) => errs[f])) {
      track('Enquiry needs fixing', { fields: FIELD_ORDER.filter((f) => errs[f]).join(', ') })
      requestAnimationFrame(() => summary.current?.focus())
      return
    }
    const message = buildMessage(values)
    const url = whatsappLink(message)
    track('Enquiry sent to WhatsApp', { service: values.service, date: values.date ? 'chosen' : 'flexible' })
    setSent({ message, url, enquiry: values })
    setCopied(false)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const reset = () => {
    setValues(emptyEnquiry)
    setErrors({})
    setTouched({})
    setAttempted(false)
    setSent(null)
  }

  const copy = async () => {
    if (!sent) return
    try {
      await navigator.clipboard.writeText(sent.message)
    } catch {
      const area = document.createElement('textarea')
      area.value = sent.message
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    track('Enquiry message copied')
    window.setTimeout(() => setCopied(false), 2500)
  }

  const describedBy = (f: Field, ...extra: string[]) => [errors[f] && `${fid(f)}-error`, ...extra].filter(Boolean).join(' ') || undefined
  const invalidFields = FIELD_ORDER.filter((f) => errors[f])

  if (sent) {
    const e = sent.enquiry
    return (
      <div ref={confirmation} tabIndex={-1} role="status" aria-live="polite" className="animate-[rise_0.9s_var(--ease-silk)] outline-none">
        <svg viewBox="0 0 64 64" className="h-16 w-16 text-gold" aria-hidden>
          <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="190" style={{ ['--len' as string]: '190', animation: 'draw 1.4s var(--ease-drape) both' }} />
          <path d="M20 33 L28.5 41 L45 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" style={{ ['--len' as string]: '40', animation: 'draw 0.8s 0.9s var(--ease-silk) both' }} />
        </svg>
        <h3 className="mt-8 font-serif text-h2">Your enquiry is ready in WhatsApp.</h3>
        <p className="mt-5 max-w-lg text-lead text-mist">
          WhatsApp has opened with your message written out. <strong className="font-medium text-ivory">Press send in WhatsApp</strong> to
          complete your enquiry.{business.replyTime ? ` ${business.replyTime}` : ''}
        </p>
        {!whatsappReady && (
          <p className="mt-4">
            <SetupHint>WhatsApp number: until it is set, WhatsApp asks which chat to send to</SetupHint>
          </p>
        )}

        <dl className="mt-10 grid gap-x-8 gap-y-5 border-y border-ivory/15 py-6 sm:grid-cols-2">
          {[
            ['Service', e.service],
            ['Name', e.name.trim()],
            ['Phone', e.phone.trim()],
            ['Preferred date', e.date ? formatDate(e.date) + (e.time && e.time !== 'Any time' ? `, ${e.time.toLowerCase()}` : '') : 'Flexible'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label text-gold">{k}</dt>
              <dd className="mt-1.5 break-words font-serif text-xl">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button href={sent.url} variant="gold" className="w-full sm:w-auto" data-source="enquiry-reopen">
            <WhatsApp size={18} /> Open WhatsApp again
          </Button>
          <button type="button" onClick={copy} className="btn btn-on-dark w-full sm:w-auto">
            {copied ? 'Copied' : 'Copy message'}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {copied ? 'Message copied to the clipboard' : ''}
        </p>
        <p className="mt-6 text-caption text-mist">
          Didn't open? Use <em>Open WhatsApp again</em>. On a computer it opens WhatsApp Web or the desktop app. You can also copy the
          message and paste it into any chat with us.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <button type="button" onClick={() => setSent(null)} className="label link-draw min-h-11">
            Edit enquiry
          </button>
          <button type="button" onClick={reset} className="label link-draw min-h-11">
            Start a new enquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Appointment enquiry">
      {attempted && invalidFields.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="mb-10 border border-error/60 p-5 text-error outline-none">
          <p className="font-medium">
            Please check {invalidFields.length === 1 ? 'one detail' : `${invalidFields.length} details`} before sending:
          </p>
          <ul className="mt-3 space-y-1.5 text-caption">
            {invalidFields.map((f) => (
              <li key={f}>
                <a
                  href={`#${fid(f)}`}
                  className="underline underline-offset-4"
                  onClick={(ev) => {
                    ev.preventDefault()
                    document.getElementById(fid(f))?.focus()
                  }}
                >
                  {LABELS[f]}: {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* i. Service */}
      <fieldset aria-describedby={describedBy('service')} aria-invalid={!!errors.service || undefined}>
        <legend className="label text-mist">
          <span className="text-gold">i.</span> {LABELS.service} <Req />
        </legend>
        <div className="mt-5 flex flex-wrap gap-2">
          {serviceOptions.map((o, i) => (
            <label key={o} className="cursor-pointer">
              <input
                type="radio"
                name="service"
                value={o}
                id={i === 0 ? fid('service') : undefined}
                checked={values.service === o}
                onChange={() => update('service', o, true)}
                className="peer sr-only"
              />
              <span className={chip(values.service === o)}>{o}</span>
            </label>
          ))}
        </div>
        <ErrorText id={`${fid('service')}-error`}>{errors.service}</ErrorText>
      </fieldset>

      {/* ii–iii. Name & phone */}
      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <div>
          <Label htmlFor={fid('name')} n="ii" required>
            {LABELS.name}
          </Label>
          <input
            id={fid('name')}
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={LIMITS.name + 10}
            required
            aria-invalid={!!errors.name || undefined}
            aria-describedby={describedBy('name')}
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
            onBlur={() => leave('name')}
            className={field}
          />
          <ErrorText id={`${fid('name')}-error`}>{errors.name}</ErrorText>
        </div>
        <div>
          <Label htmlFor={fid('phone')} n="iii" required>
            {LABELS.phone}
          </Label>
          <input
            id={fid('phone')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            maxLength={LIMITS.phone}
            placeholder="07XX XXX XXX or +254 …"
            required
            aria-invalid={!!errors.phone || undefined}
            aria-describedby={describedBy('phone')}
            value={values.phone}
            onChange={(e) => update('phone', e.target.value)}
            onBlur={() => leave('phone')}
            className={field}
          />
          <ErrorText id={`${fid('phone')}-error`}>{errors.phone}</ErrorText>
        </div>
      </div>

      {/* iv. Date & time */}
      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <div>
          <Label htmlFor={fid('date')} n="iv" optional>
            {LABELS.date}
          </Label>
          <input
            id={fid('date')}
            type="date"
            min={range.min}
            max={range.max}
            aria-invalid={!!errors.date || undefined}
            aria-describedby={describedBy('date', `${fid('date')}-hint`)}
            value={values.date}
            onChange={(e) => update('date', e.target.value)}
            onBlur={() => leave('date')}
            className={cn(field, 'min-h-[3.1rem]', !values.date && 'text-ivory/45')}
          />
          <p id={`${fid('date')}-hint`} className="mt-2 text-caption text-mist">
            We'll confirm the exact time with you on WhatsApp.
          </p>
          <ErrorText id={`${fid('date')}-error`}>{errors.date}</ErrorText>
        </div>
        <fieldset>
          <legend className="label text-mist">
            {LABELS.time} <span className="normal-case tracking-normal text-mist">(optional)</span>
          </legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {timeOptions.map((o) => (
              <label key={o} className="cursor-pointer">
                <input
                  type="radio"
                  name="time"
                  value={o}
                  checked={values.time === o}
                  onChange={() => update('time', o, true)}
                  className="peer sr-only"
                />
                <span className={chip(values.time === o)}>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* v. Details */}
      <div className="mt-10">
        <Label htmlFor={fid('details')} n="v" required>
          {LABELS.details}
        </Label>
        <textarea
          id={fid('details')}
          rows={4}
          maxLength={LIMITS.details}
          required
          placeholder="For example: a fitted dress for a wedding in June, in ivory lace with long sleeves. Or: take in a suit jacket and shorten the trousers."
          aria-invalid={!!errors.details || undefined}
          aria-describedby={describedBy('details', `${fid('details')}-count`)}
          value={values.details}
          onChange={(e) => update('details', e.target.value)}
          onBlur={() => leave('details')}
          className={cn(field, 'resize-y leading-relaxed')}
        />
        <div className="mt-2 flex items-start justify-between gap-4">
          <ErrorText id={`${fid('details')}-error`} className="mt-0">
            {errors.details}
          </ErrorText>
          <p id={`${fid('details')}-count`} className="ml-auto shrink-0 text-caption lining-nums tabular-nums text-mist">
            {values.details.length}/{LIMITS.details}
          </p>
        </div>
      </div>

      {/* Preview */}
      <details className="group mt-10 border-l border-gold/60 pl-5">
        <summary className="label flex min-h-11 cursor-pointer list-none items-center gap-2 text-mist marker:hidden">
          <span className="transition-transform duration-300 group-open:rotate-90">›</span> Preview your WhatsApp message
        </summary>
        <p className="mt-3 whitespace-pre-wrap break-words font-serif text-lg italic leading-relaxed text-ivory/85">
          <WhatsAppText text={buildMessage(values)} />
        </p>
      </details>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <button type="submit" className="btn btn-gold w-full sm:w-auto" data-source="enquiry-form">
          <WhatsApp size={18} /> Send enquiry on WhatsApp
        </button>
        <p className="text-caption text-mist">Opens WhatsApp with your message ready. Nothing is sent until you press send.</p>
      </div>
    </form>
  )
}

/** Shows *bold* the way WhatsApp will render it */
function WhatsAppText({ text }: { text: string }) {
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    /^\*[^*\n]+\*$/.test(part) ? (
      <strong key={i} className="font-semibold not-italic text-ivory">
        {part.slice(1, -1)}
      </strong>
    ) : (
      part
    ),
  )
}

function Req() {
  return (
    <>
      <span aria-hidden className="text-gold">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  )
}

function Label({ htmlFor, n, required, optional, children }: { htmlFor: string; n: string; required?: boolean; optional?: boolean; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="label block text-mist">
      <span className="text-gold">{n}.</span> {children} {required && <Req />}
      {optional && <span className="normal-case tracking-normal text-mist"> (optional)</span>}
    </label>
  )
}

function ErrorText({ id, children, className }: { id: string; children?: string; className?: string }) {
  if (!children) return null
  return (
    <p id={id} className={cn('mt-2 text-caption text-error', className)}>
      {children}
    </p>
  )
}
