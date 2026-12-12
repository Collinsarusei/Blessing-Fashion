import { business } from '../config/business'

/*
 * Counting enquiries. WhatsApp never reports back whether a message was
 * actually sent, so what we can measure honestly is intent: how many visitors
 * open WhatsApp with an enquiry, and from where on the page.
 *
 * Nothing loads unless a provider is set in business.analytics.
 */

type Props = Record<string, string | number>
type PlausibleFn = ((event: string, options?: { props?: Props }) => void) & { q?: unknown[] }

declare global {
  interface Window {
    plausible?: PlausibleFn
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

function loadScript(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement('script')
  s.src = src
  s.defer = true
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v))
  document.head.appendChild(s)
}

export function track(event: string, props: Props = {}) {
  window.plausible?.(event, { props })
  window.gtag?.('event', event.toLowerCase().replace(/\W+/g, '_'), props)
  if (import.meta.env.DEV) console.debug('[track]', event, props)
}

export function initAnalytics() {
  const { plausibleDomain, ga4Id } = business.analytics

  if (plausibleDomain) {
    // Queue events fired before the script arrives
    window.plausible =
      window.plausible ||
      Object.assign((...args: unknown[]) => (window.plausible!.q = window.plausible!.q || []).push(args), { q: [] as unknown[] })
    loadScript('https://plausible.io/js/script.js', { 'data-domain': plausibleDomain })
  }

  if (ga4Id) {
    window.dataLayer = window.dataLayer || []
    window.gtag = (...args: unknown[]) => window.dataLayer!.push(args)
    window.gtag('js', new Date())
    window.gtag('config', ga4Id)
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`)
  }

  // One listener for every WhatsApp link on the page; `data-source` says where it was
  document.addEventListener(
    'click',
    (e) => {
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="wa.me"]')
      if (link) track('WhatsApp opened', { source: link.dataset.source ?? 'link' })
    },
    { capture: true },
  )
}
