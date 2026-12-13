# Blessing Fashions and Tailoring

An editorial, cinematic one-page website for a bespoke fashion and tailoring atelier.
Creative direction, design system and motion strategy: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md).

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · GSAP 3 (ScrollTrigger, SplitText) · Lenis

```bash
npm install
npm run dev          # local development
npm run build        # typecheck + production build → dist/
npm run preview      # serve the production build
npm run photos       # process client photos from /media-src (see below)
npm run placeholders # regenerate the temporary placeholder images
npm run preview-images # client-approved photos in /inspiration → WebP in public/media/preview
```

---

## The page

| # | Chapter | Component | Signature moment |
|---|---|---|---|
| — | Prelude | `layout/Preloader` | Gold thread draws the monogram, the veil lifts (once per session) |
| 00 | The First Look | `sections/Hero` | A full-screen slideshow of everything the house makes and sells: Bridal, African fashion, Menswear, Bridal party, Jewellery, Evening. The coming looks wait beside the copy as an "Up next" deck of cards (three on desktop, two on phones). Every 4 s the first card grows from its place into the full picture while the old one drifts left, blurs and sinks away, and the deck moves up. On wide screens a look shows three portrait photos side by side; phones show one. Cards and bars pick a look; a button pauses (it starts paused, with cross-fades, for visitors who prefer reduced motion). BLESSING (serif) over FASHIONS (Inter Display) rise letter by letter over it, scaled down only on short screens; on desktop the picture insets into a framed photo as the page turns ivory, still changing, with its caption following. Slides, photos and timing: `src/content/hero.ts`; deck layout: end of `global.css` |
| 01 | The Story | `sections/Manifesto` | Statement read word-by-word with the scroll; numerals on a tape-measure ruler |
| 02 | The Atelier | `sections/Atelier` | Three layered photographs at different depths, then a drifting strip of details |
| 03 | The Offering | `sections/Offering` | Typographic service index; a photo follows the cursor; rows open to details and a prefilled WhatsApp enquiry |
| 04 | The Lookbook | `sections/Lookbook` + `Lightbox` | Lights dim; editorial spreads with category filters (Bridal Party first); full-screen look viewer |
| 05 | Our Store | `sections/Store` | Ready-made pieces from the shop in an even grid, filtered by Dresses / Girls & flower girls; every piece opens a WhatsApp order naming it. Content: `src/content/store.ts` |
| 06 | The Jewellery | `sections/Jewellery` | One lead piece and two drifting columns; every piece opens a WhatsApp enquiry naming it |
| 07 | The Process | `sections/Process` | Sticky photograph swaps with a veil while a gold thread draws down the five steps |
| — | Interlude | `sections/Interlude` | Deep-parallax cloth and a single line |
| 08 | In Their Words | `sections/Testimonials` | One voice at a time, set large, no autoplay |
| 09 | Begin | `sections/Booking` | Four-question guided enquiry composes a WhatsApp message, previewed live |
| — | Footer | `layout/Footer` | A vast wordmark rising from the bottom edge |

Chapter numbers come from the order in `chapters` (`src/content/site.ts`); add or move a chapter there and every number follows.

Persistent chrome: adaptive header (`Header`, with plain-language links on desktop: Services, Lookbook, Jewellery, Contact), curtain menu (`MenuOverlay`), desktop chapter "tape measure" (`ChapterRail`), WhatsApp float / mobile booking bar (`WhatsAppFloat`), labelled "View" cursor over looks (`Cursor`).

## Structure

```
src/
├── config/business.ts  ← WhatsApp number, phone, email, address, hours, socials (null until provided)
├── content/            ← all copy (edit these, not components)
│   ├── site.ts            brand copy, chapters
│   ├── services.ts        The Offering (incl. Jewellery & Accessories)
│   ├── jewellery.ts       The Jewellery: piece names and descriptions
│   ├── looks.ts           The Collection
│   ├── process.ts         steps & timelines
│   ├── testimonials.ts
│   ├── media-slots.json   every image slot: id, ratio, alt text, shooting brief
│   └── photo-manifest.json  written by `npm run photos`, don't edit by hand
├── components/
│   ├── ui/             Media, RevealText, Button, ChapterMarker, Monogram, Icons
│   ├── layout/         Header, MenuOverlay, ChapterRail, Preloader, WhatsAppFloat, Cursor, Footer
│   └── sections/       one file per chapter
├── providers/SmoothScroll.tsx   Lenis ↔ GSAP ticker, scrollTo / lock / unlock
├── lib/                gsap (plugins, motion tokens, media queries), whatsapp, media, store
└── styles/             tokens.css (design tokens as Tailwind @theme), global.css
```

## Design system (summary)

Concept: **Champagne Editorial Luxury**. Every colour and typeface is a token in `src/styles/tokens.css`; change it there and it changes everywhere.

- **Colour:** Warm Ivory `#F4EFE7` (`ivory`, the main background), Soft Linen `#E5D9CA` (`linen`) and Warm Black `#29231F` (`ink`) for alternating sections, Champagne `#D8C5A5` (`champagne`), Muted Taupe `#77665A` (`taupe`). Antique Gold `#A88C65` (`gold`) is only a thread: hairlines, numerals, small accents. The brand gold and taupe are too light for small text on linen, so two AA text tones are derived from them: `stone #6B5C51` (secondary text on light) and `gold-ink #6D5B42` (gold text on light). `mist #B3A897` is secondary text on dark.
- **Type:** Section headlines (`h2`) are Inter Display with the italic accent word in Cormorant (rule at the end of `global.css`). Cormorant Garamond (statements, quotes, service and look names; italics carry emotion), Inter (body, navigation, buttons, tracked uppercase `label`; its optical-size axis switches to the **Inter Display** cut at large sizes, and `display-sans` forces it for words that must shout, like FASHIONS in the hero), Italiana (`statement` class, only for occasional decorative lines: the hero caption, the Interlude, the Atelier watermark and the footer wordmark). Fluid scale `text-display / h1 / h2 / h3 / quote / lead / label / caption`.
- **Grid:** 4 / 8 / 12 columns (`grid-page`), page margins `clamp(16px, 4vw, 64px)`, section rhythm `section-y`.
- **Motifs:** *the Veil* (clip-path reveals), *the Thread* (gold lines that draw with scroll), *the Measure* (numbered chapters, tick rulers).

## Motion & accessibility

- All scroll choreography runs through `gsap.matchMedia()` with the shared conditions in `src/lib/gsap.ts`:
  pinning and horizontal travel only at ≥1024px; Lenis smooth scrolling only on fine-pointer devices (touch keeps native scrolling).
- **Attribute-driven effects** (`src/hooks/useScrollEffects.ts`, one GSAP context for the whole page). Add these to any element:

  | Attribute | Effect |
  |---|---|
  | `data-reveal` | block rises and fades in (use for paragraphs; never split long text) |
  | `data-draw` | hairline draws left → right |
  | `data-reveal-img` | image frame opens upward, photo settles from a zoom; batched with stagger |
  | `data-parallax="n"` | layered depth: `n` vh of travel; positive = foreground (faster), negative = background (slower). Keep \|n\| ≤ 12; halved on mobile |
  | `data-window` | a dark chapter opens like a window as it arrives |

  Headlines use `<RevealText by="lines" \| "words" \| "chars">`. Photos use `<Media reveal="up" \| "center" parallax={n} zoom>` (`zoom` = slow hover zoom inside a `.group`).
- **Pinned moments** (desktop only): the hero insets into a framed photo; the Collection travels sideways; the Interlude holds while Testimonials slides over it. With a fine pointer, pins use `pinType: 'transform'` (frame-synced with Lenis), so pinning causes no layout shift.
- **Portfolio:** hovering a look tightens its frame and dims the others; the viewer opens *out of* the card and returns to it (FLIP), with arrows, swipe, a tick index, keyboard, and click-to-zoom detail on desktop.
- **`prefers-reduced-motion: reduce`:** no preloader, Lenis, pinning, parallax, split-text or cursor; the gallery becomes a native swipe; everything is visible and readable.
- Content is never hidden by CSS. Hidden starting states are set by JavaScript only when motion is allowed.
- Menu and lightbox trap focus, close on Esc, and restore focus. Skip link, labelled landmarks, 44px touch targets, visible gold focus rings.
- Animations touch only `transform`, `opacity` and `clip-path`.

---

## Enquiries & contact

**All contact details live in `src/config/business.ts`.** Every value starts as `null`. The site shows only what is set and never invents a number, address, account or opening hours. While `showSetupHints` is `true`, each missing detail appears as a dashed **"Not set"** marker. Turn it off before launch.

- **WhatsApp:** `whatsapp` is set to **+254 721 442 222** (0721 442 222). Every WhatsApp button, the enquiry form and the floating contact use it. Numbers can be written in local format (`07XX XXX XXX`); `countryCode` (`254`, Kenya) is added automatically.
- **Enquiry form** (`EnquiryForm.tsx`, logic in `src/lib/enquiry.ts`): service, name, phone, preferred date and time, and a description. It validates as you go, explains each error, keeps a draft for the session, and opens WhatsApp with a structured, URL-encoded message. Nothing is sent until the visitor presses send in WhatsApp; the confirmation says so and offers re-open, copy and edit.
- **Entry points:** hero ("Book an appointment" and "WhatsApp us"), each service's "Book this service" (pre-selects it in the form), the floating WhatsApp button (desktop), and the bottom bar on phones ("Book an appointment" and "Chat").
- **Counting enquiries:** WhatsApp never tells a website whether a message was sent, so the site counts *intent*: "WhatsApp opened" (with where on the page), "Enquiry started", "Enquiry needs fixing", "Enquiry sent to WhatsApp" (with the service) and "Enquiry message copied". Set `analytics.plausibleDomain` (cookieless) or `analytics.ga4Id` in `business.ts` to start collecting; nothing loads until then.
- **Founder & figures:** `founder`, `established` (also gives "years at the cutting table") and `garmentsMade` are empty until real values are added; their parts of the Story section stay hidden until then.
- **Visit section and footer:** address with Maps and directions links (built from the address), hours, phone, email and social profiles, each shown only when configured.

## The Lookbook (portfolio)

Everything lives in **`src/content/portfolio.json`**. No component changes are needed.

- **Add a photograph:** save the customer-approved original as `media-src/<name>.jpg`, add an item, then run `npm run photos`:
  ```json
  { "photo": "<name>", "category": "bridal-occasion", "title": "Ivory lace gown",
    "description": "Silhouette, cloth, finishing, occasion.",
    "details": { "Cloth": "Chantilly lace", "Fittings": "Three" } }
  ```
  The photo's real proportions are used automatically, and the layout composes it into an editorial spread.
- **Add a category:** add `{ "id", "label", "description" }` to `categories`. Filters only show categories that have photographs.
- **Remove or reorder:** delete or move items; the gallery shows them in file order.
- **Bridal Party** (`flower-girl-01` to `04`) and all jewellery photos (`jewellery-01` to `05`, `service-jewellery`, `menu-jewellery`) are the client's own photographs, processed with `npm run photos`; they open the lookbook. The other 20 entries are **placeholders**, not client work. Each one shows a design-preview image (see below) or, without one, generated art (`placeholderArt`). The `description` of each entry is the brief for the real photograph; while a preview image is shown, its own caption from `preview-images.json` is used instead. Replace each with a real photo under the same `photo` name, write its title and description, and delete its `placeholderArt`. `npm run photos` lists those still waiting.

## Our Store

Ready-made pieces live in **`src/content/store.ts`** (slot, category, name, description), shown at `/#store`. Each gets an "Order on WhatsApp" link naming the piece. The shop photos `public/media/photos/original1–4.jpeg` are processed from `media-src/store-01…04.jpeg`; the flower-girl dresses reuse their lookbook photos. To add a piece: save its photo as `media-src/store-05.jpg`, add a `store-05` slot to `media-slots.json`, run `npm run photos`, and add an entry. No prices are shown until the client wants them.

## The Jewellery

Pieces live in **`src/content/jewellery.ts`** (name, description, image slot `jewellery-01`…). Each piece gets an "Ask about this piece" link that opens WhatsApp with the piece named. To add a piece, add a slot to `media-slots.json`, save its photo as `media-src/<slot>.jpg`, run `npm run photos`, and add an entry. No prices are shown; add them to the descriptions only if the client wants them public.

## Replacing placeholders

With `showSetupHints: true` in `src/config/business.ts`, every temporary image carries a visible **`PLACEHOLDER · <slot-id>`** tag (hover it to see the shooting brief) and every missing contact detail shows a dashed "Not set" marker. It is currently `false`, so the page reads as finished: turn it on to review what is still missing.

### Photographs
1. Find the slot ids and briefs in `src/content/media-slots.json`.
2. Save the client's originals (full resolution, not WhatsApp/Instagram copies) into `/media-src`, **named after the slot**, e.g. `media-src/hero-main.jpg`, `media-src/look-03.png`.
3. Run `npm run photos`. Each photo is converted to AVIF/WebP/JPEG at 640–2400px with a blur-up preview, and automatically replaces its placeholder; the tag disappears.
4. If a photo's crop needs adjusting, pass `position="50% 30%"` (CSS object-position) to that `<Media>`.

To add or remove portfolio looks, edit `looks.ts` and add matching slots to `media-slots.json`.

### Client-approved photographs
The client chose the site's photography from Pinterest. These are approved design assets and are published on the site: **do not replace them with stock photos or placeholders.**

- Originals: `/inspiration` (full size, kept local: git- and Vercel-ignored).
- `src/content/preview-images.json` maps each slot id to one photo, with its crop (`position`, CSS object-position), alt text and, for lookbook looks, a caption. Unused photos are listed under `spare`.
- `npm run preview-images` converts every photo to WebP at 320–2400px (never upscaled) with a blur-up preview, into `public/media/preview/` and `src/content/preview-manifest.json`. Both are committed and deployed. Re-run it after adding or changing a photo, then commit the output.
- Priority per slot: a photo of Blessing's own work (`npm run photos`), then the client-approved photo, then the generated placeholder.
- Full list of photos and where each is used: `docs/ASSET-INVENTORY.md`.

### Hero film (optional, recommended)
Encode a 6–10s muted loop (H.264 MP4 under ~2.5 MB, optional WebM), place it in `public/media/video/`, and set `heroVideo` in `src/content/site.ts`. It replaces the first (Bridal) slide; visitors who prefer reduced motion see the still image.

### Text
Everything marked `PLACEHOLDER` lives in `src/content/*`. Contact details live in `src/config/business.ts` (see below).

## Before launch checklist

- [ ] **Testimonials:** the current quotes are written placeholders, so the "In Their Words" chapter is left off the site (and the menu) until a quote in `src/content/testimonials.ts` has a real client name. Replace them with real client words, with written consent; the chapter then appears by itself. Do not publish invented reviews.
- [ ] `src/config/business.ts`: phone, email, address, city, hours, reply time, year established, founder name, garments made, social profile URLs, analytics. Groups with nothing set are hidden; set `showSetupHints: true` to see what is missing. (WhatsApp number is set.)
- [ ] Founder story (Manifesto + Atelier copy) and the three proof numbers in `Manifesto.tsx`
- [ ] Services list, timelines and pricing wording (`services.ts`, `process.ts`); remove Menswear if not offered
- [ ] Portfolio titles, fabrics and stories (`looks.ts`), with client permission for every photo
- [ ] All photographs processed via `npm run photos` (no `PLACEHOLDER` tags left)
- [ ] **Site address:** set `siteUrl` in `src/config/seo.json` (or build with `SITE_URL=https://your-domain npm run build`; on Netlify and Vercel the production URL is picked up automatically). Without it, WhatsApp/Facebook share previews show no image, and there is no canonical URL or `sitemap.xml`. The build prints a warning while it is missing
- [ ] **Crawlers:** `src/config/robots.ts` writes `robots.txt` (search engines, AI search bots and AI training crawlers; set `allowAiTraining = false` to block training only), `sitemap.xml` (with the shop's own photos for image search; needs the site URL) and `llms.txt` (a summary for AI assistants, built from the site content). After launch, submit `https://<domain>/sitemap.xml` in Google Search Console and Bing Webmaster Tools
- [ ] `src/config/seo.json`: title, description, share text, and the Open Graph image `public/og-image.jpg` (replace with a real 1200×630 photo). Search-engine data (JSON-LD) is generated from `business.ts` and written into the page at build time
- [ ] Logo: the "B" monogram in `ui/Monogram.tsx` is a typographic stand-in; swap for the client's mark if one exists
- [ ] Analytics: every WhatsApp CTA carries a `data-source` attribute ready for event tracking

## Deploying to Vercel

`vercel.json` sets everything (Vite, `npm ci`, `npm run build`, output `dist`, cache headers); Node 22.12 or newer.

- **Vercel CLI:** from this folder run `npx vercel` (first time: link a new project, accept the detected settings), then `npx vercel --prod`.
- **GitHub:** push the project and import the repository at vercel.com/new. No settings to change.

The client-approved photographs are deployed from their committed WebP copies in `public/media/preview/`. Only the full-size originals in `inspiration/` stay local (`.vercelignore`, `.gitignore`). Paths are case-sensitive on Vercel: keep slot `file` names in `preview-images.json` exactly as the files are named.

### Client demo link (sample photos, before the client's own arrive)

A separate, unlisted copy for the client to review the design with the design-preview photographs. It is not the public site:

```
npm run demo              # builds dist-demo/ and puts it online; first time: create a NEW project, e.g. "blessing-preview"
```

Send the client the address it prints (`https://blessing-preview….vercel.app`). The demo is marked noindex (meta tag, `X-Robots-Tag` header, `robots.txt`) so search engines leave it out, the footer notes that sample photographs stand in, and `dist-demo/` is git-ignored so the images never reach GitHub. Delete the demo project in Vercel once her own photographs are on the real site.

## Not in this phase (see blueprint §2 / §6)

Inner pages (`/collections/:slug`, `/atelier`, `/services`, `/bespoke`, `/contact`), React Router with static prerendering, and a CMS. The homepage is self-contained and the components (`Media`, `RevealText`, `Lightbox`, the content model) are built to be reused by those pages.
