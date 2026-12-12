# Blessing Fashions and Tailoring: Creative & Technical Blueprint

> Status: pre-production. No code yet. This document is what the build follows.
> Placeholders in `[brackets]` need client input (see §7).

---

## 1. Creative Direction

### 1.1 The brand truth

The name gives the story away. A *blessing* is a gift that arrives at the right moment. Bespoke tailoring is the same thing: a garment begun in conversation and finished for one particular day, whether a wedding, a graduation, a first board meeting or a mother-of-the-bride entrance.

Most tailoring sites sell **services**. This one sells **the moment of being seen**, and shows the craft that makes that moment possible.

**Positioning line:** *Garments made to the measure of your moment.*

### 1.2 Creative concept: "The Unveiling"

The whole site plays out like a private fitting: you are welcomed in, shown the atelier, the cloth, the hands, the process, and then the finished garment is revealed. Every interaction comes from one of three craft motifs, which keeps the motion coherent instead of decorative.

| Motif | Meaning | How it appears on the site |
|---|---|---|
| **The Veil** | Fabric lifting to reveal | Image masks that open vertically like a curtain or a drape being pulled away; route transitions as an ink curtain |
| **The Thread** | Continuity, care, one hand from start to finish | A single fine gold line that draws itself on scroll and connects the chapters (strongest in the Process section) |
| **The Measure** | Precision, made for *you* | Tape-measure tick rulers as dividers, chapter numerals (`01 —`), annotations like `Look 07 · Silk mikado · 14 fittings hrs` |

### 1.3 Mood & references (spirit, not imitation)

- **Print editorial:** the pacing of *The Gentlewoman*, *AnOther*, *Vogue* long-form features. One idea per spread, white space treated as a material.
- **Luxury house sites:** restrained navigation, typography doing the heavy lifting, photography left uncluttered.
- **Cinema:** slow push-ins, letterboxed frames, warm window light, cuts timed to the scroll.
- **The atelier itself:** chalk, pins, selvedge, tissue paper, worn measuring tape, natural light across a cutting table.

### 1.4 Personality

| We are | We are not |
|---|---|
| Elegant, warm, assured | Cold, aloof, "exclusive" in a gatekeeping way |
| Feminine with strength | Pink, frilly, "girly" |
| Timeless | Trend-chasing |
| Intimate (a person, not a factory) | Corporate |
| Quietly confident | Salesy, discount-led |

### 1.5 Voice & copy

Short sentences. Second person. Sensory nouns. No exclamation marks, no "We are a one-stop shop".

- Hero: **Blessing** / *Garments made to the measure of your moment.*
- Manifesto: *Some garments are bought. Ours are begun with a conversation, a line of chalk, and the quiet certainty that it was made for you alone.*
- Process: *From first sketch to final seam.*
- Booking: *Begin your garment.*
- Footer: *Made by hand. Made for you.*
- 404: *This page has come unstitched.*

### 1.6 Photography art direction

This makes or breaks the project. The site is designed around photography, and weak images cannot be rescued by animation.

- **Light:** natural, directional window light; warm (≈4500–5200K grade); soft shadows. No ring lights, no flat studio white.
- **Grade:** lifted blacks, creamy highlights, slightly desaturated with skin tones protected. One consistent preset across the whole set.
- **Three image families,** which the layouts alternate between:
  1. **Portrait / Look.** Full-length editorial shots of finished garments on clients or models (4:5, 2:3).
  2. **Detail / Macro.** Beading, hand-stitching, lace edges, buttons, pressed seams (1:1, 4:5).
  3. **Atelier / Hands.** Founder at work: chalk, scissors, pinning on a form, fabric bolts (16:9, 3:2).
- **Motion footage:** 3–4 clips of 6–10 seconds each (fabric falling, a dress turning, scissors through cloth, a hand running along a hem). Shot at 50/60fps so slow-motion stays clean.
- **No stock photography** in the portfolio. If the existing photos are inconsistent, recommend one half-day editorial shoot (shot list in §7.4).

---

## 2. Sitemap

Phase 1 is a **storytelling homepage** plus focused depth pages. The homepage tells the whole story on its own; the inner pages serve visitors who want more detail and help SEO.

```
/                         Home: the full cinematic story (chapters 01–07)
├── /collections          Portfolio index (filterable lookbook)
│   └── /collections/:slug   Look detail (one garment's story)
├── /atelier              About: founder, studio, values, process in depth
├── /services             The Offering: each service, timelines, pricing guide, FAQ
├── /bespoke              Book a fitting: guided WhatsApp enquiry + what to expect
├── /contact              Visit, hours, map, all channels
├── /privacy              Privacy & cookies
└── /404                  "This page has come unstitched."
```

**Phase 2 (optional):** `/journal` for styling notes and bridal guides (SEO value), a `/bridal` landing page if bridal is the main revenue line, and a CMS so the client can add looks themselves.

**Homepage chapter map** (anchor IDs used by the menu):

| # | Chapter | Anchor | Purpose |
|---|---|---|---|
| 00 | Prelude | — | Preloader → hero curtain |
| 01 | Hero | `#top` | Cinematic first impression |
| 02 | Manifesto | `#story` | Who we are, in one breath |
| 03 | The Atelier | `#atelier` | The founder and the human craft |
| 04 | The Offering | `#services` | Services |
| 05 | The Collection | `#collection` | Portfolio highlights |
| 06 | From Sketch to Seam | `#process` | The process |
| 07 | In Their Words | `#testimonials` | Social proof |
| 08 | Begin Your Garment | `#book` | WhatsApp booking |
| — | Footer | — | Contact, socials, legal |

---

## 3. Visual Design System

### 3.1 Colour

The palette is warm and low in saturation. Gold works as a **thread, never a fill**: hairlines, numerals, focus rings, the odd italic word. No gradients, glows or glass.

| Token | Hex | Role |
|---|---|---|
| `ivory` | `#F6F1E9` | Primary background (paper) |
| `linen` | `#EDE5D8` | Alternate section background, image placeholders |
| `champagne` | `#E3D3B8` | Soft panels, hover fills, selection colour |
| `sand` | `#C9B79C` | Borders on light, disabled states, tick rulers |
| `stone` | `#6E6355` | Secondary text on ivory (≈5.2:1, AA) |
| `ink` | `#0E0D0B` | Primary text; dark-chapter background (warm black, never `#000`) |
| `charcoal` | `#2A2723` | Surfaces on dark, secondary dark |
| `gold` | `#B08D57` | Decorative accent: hairlines, numerals, thread. **On dark only for text** (≈6.3:1 on ink) |
| `gold-ink` | `#7A5C30` | Gold-tinted text on light backgrounds (≈5.5:1 on ivory, AA) |

**Section colour rhythm on Home:** ivory → ivory → linen → ivory → **ink** (Collection) → ivory → linen → **ink** (Booking + footer). Moving into an ink chapter is a deliberate scroll transition (§5) and feels like the lights dimming in a cinema.

### 3.2 Typography

| Role | Typeface | Notes |
|---|---|---|
| Display / headings | **Cormorant Garamond** (free, self-hosted) | High-contrast serif with a beautiful italic. Use weights 300–500 only. *Upgrade path if budget allows:* PP Editorial New, Canela or GT Super (licensed). |
| Body / UI / labels | **Jost** (free, variable) | Geometric sans from the Futura line, which fashion houses have long used. Uppercase tracked labels look couture. |

Rules: italics carry emotion (one or two words per heading, sometimes in `gold-ink`). Uppercase only for labels at 11–13px with `0.18–0.24em` tracking. Body text never goes below 16px on mobile.

**Fluid type scale** (min at 360px → max at 1600px):

| Token | Size | Line height | Use |
|---|---|---|---|
| `display` | `clamp(4.5rem, 16vw, 15rem)` | 0.85 | Hero wordmark, footer wordmark |
| `h1` | `clamp(3rem, 8vw, 7.5rem)` | 0.92 | Chapter titles |
| `h2` | `clamp(2.25rem, 5vw, 4.5rem)` | 1.0 | Section headlines, manifesto |
| `h3` | `clamp(1.5rem, 2.6vw, 2.25rem)` | 1.15 | Service names, look titles |
| `quote` | `clamp(1.75rem, 3.6vw, 3.25rem)` | 1.2 | Testimonials (italic) |
| `body-lg` | `1.125rem–1.25rem` | 1.6 | Intro paragraphs |
| `body` | `1rem–1.0625rem` | 1.65 | Body copy, measure 60–68ch |
| `label` | `0.75rem` uppercase, `0.2em` | 1.2 | Eyebrows, nav, captions |
| `caption` | `0.8125rem` | 1.4 | Image annotations |

### 3.3 Grid, spacing & layout

- **Columns:** 12 desktop (≥1024px), 8 tablet (640–1023px), 4 mobile (<640px).
- **Gutters:** 24px / 20px / 16px. **Page margins:** `clamp(16px, 4vw, 64px)`. **Max content width:** 1600px; images may bleed past it.
- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256.
- **Section rhythm:** vertical padding `clamp(96px, 14vw, 240px)`. Sections should have *different* rhythms on purpose: some tight and dense, some airy.
- **Composition principle:** asymmetry. Text often sits in columns 2–6 against images in columns 7–12, or is offset by one column. Images break the grid (bleed, overlap a heading, hang into the next section). Each section gets its own composition so no two look alike (§4).

### 3.4 Image system

| Ratio | Use |
|---|---|
| 21:9 / 16:9 | Hero video, cinematic interludes |
| 4:5 | Default portrait (portfolio, atelier) |
| 2:3 | Tall editorial looks |
| 3:4 | Services hover previews |
| 1:1 | Details / macro |

- Every image sits in a **frame** (an `overflow: hidden` container with a fixed aspect ratio). The image inside is scaled 1.1–1.15 so it has room for parallax and reveal movement without exposing edges.
- **Placeholder:** `linen` background plus a blurred LQIP, so there is never an empty white box or layout shift.
- **Captions:** small `label` text with a numeral, e.g. `07 — The Amara Gown · Bridal · 2025`.

### 3.5 Components & ornaments

- **Buttons:** (a) *Primary*: rectangular, 1px `ink` border, uppercase label, fills with `ink` from the bottom on hover (Veil motif). (b) *Text link*: an underline that draws left→right on hover and retracts right→left on leave. (c) *WhatsApp CTA*: primary style with a small monoline WhatsApp glyph. Never the green brand pill.
- **Dividers:** a 1px `sand` hairline, or a **tick ruler** (tape-measure marks) for chapter breaks.
- **Chapter marker:** `02 — The Atelier` in `label`, with the numeral in `gold`/`gold-ink`.
- **Grain:** an optional static noise overlay at 3–4% opacity on dark chapters only, to give a film feel. Static, never animated (performance).
- **Custom cursor (desktop with fine pointer only):** a small ink dot that grows into a labelled circle ("View", "Drag") over interactive media. Native cursor stays available, and it is disabled under reduced motion.
- **Iconography:** thin 1–1.25px monoline icons only (Phosphor Light or custom). No filled or cartoon icons.
- **Radius:** 0 everywhere. Sharp edges read as tailored. The only exception is the circular cursor and WhatsApp float.

---

## 4. Section-by-Section Layout (Home)

Each chapter has a different composition, motion beat and colour.

### 00 · Prelude (preloader)
- Ivory screen. A gold thread draws the **"B" monogram** in a single continuous SVG stroke (~1.2s), then the ivory panel lifts like a veil to reveal the hero.
- Shown **once per session** only, capped at 1.8s, and skippable on click. Skipped entirely under reduced motion and on repeat visits.

### 01 · Hero: "The First Look"
- **Desktop:** full-bleed `100svh` muted video loop (or a still with a slow 12s push-in). Wordmark **BLESSING** in `display` size, letters rising out of a mask one by one, with the bottom edge of the letters cropped by the frame. Top-left eyebrow: `Fashions & Tailoring · Est. [year] · [City]`. Bottom-left: the positioning line. Bottom-right: a thin vertical scroll cue with a gold thread running down it.
- **Scroll beat (signature moment):** as the user scrolls, the full-bleed video **insets into a framed editorial image** (clip-path shrinks from full screen to a 4:5 frame with ivory margins) while the wordmark drifts up and fades. Cinema becomes magazine, which sets up the whole site.
- **Mobile:** portrait-cropped video (separate 9:16 file), wordmark stacked if needed, a shorter inset beat with no pinning, and a sticky "Book on WhatsApp" bar appearing after the hero.

### 02 · Manifesto: "Why We Make"
- Ivory. One large serif statement (`h2`, columns 2–11) revealed **word by word, scrubbed to scroll** (words go from 15% to 100% opacity). Two words in italic `gold-ink`.
- A small founder portrait (3:4, around 20% width) floats off-grid to the right with gentle parallax, alongside a handwritten-style signature (SVG, drawn on enter).
- Below it: three quiet "proof" numerals on a tick ruler, e.g. `[12] years · [800+] garments · [1] pair of hands`.

### 03 · The Atelier: "The Hands Behind It"
- Linen background. **Asymmetric split:** a tall 2:3 atelier portrait bleeds off the left edge (columns 1–6) with slow parallax; text sits on the right (columns 8–11), giving the founder's story in two short paragraphs plus a text link to `/atelier`.
- Then a **horizontal strip of 4–5 detail images** (hands, chalk, pins, scissors, selvedge) that drifts sideways as you scroll down. It is not pinned; it just moves at a different speed. This is "the texture of the work".

### 04 · The Offering: "Services"
- Ivory. **Not cards.** A large typographic index list, each row a hairline-separated line: `01  Bridal & Bridesmaids  ·  Gowns, reception looks, aso-ebi / bridal parties  →`
- Proposed rows (to confirm, §7): Bridal · Evening & Occasion · Bespoke Everyday & Workwear · Traditional & Cultural Wear · Menswear & Suiting (if offered) · Alterations & Restyling.
- **Desktop hover:** the row's serif title slides 24px right, the rest of the list dims to 35%, and a 3:4 image *for that service* appears near the cursor, unmasked by a quick veil and lagging slightly behind it for a weighted feel.
- **Mobile/touch:** each row is an accordion. Tapping expands a description, an inline image, "typical timeline" and an **Enquire on WhatsApp** link prefilled with that service.

### 05 · The Collection: "Selected Work"
- **Ink background.** The scroll transition dims ivory to ink as the chapter enters. Gold numerals.
- **Desktop:** a **pinned horizontal gallery**. Vertical scroll moves a track of 8–10 looks sideways. Sizes vary (a tall 2:3, then a 4:5, then a pair of 1:1 details, then a 16:9 atelier frame) so it reads like a lookbook, not a carousel. Each image does a subtle inner parallax against the track movement. A progress tick ruler sits along the bottom (`03 / 10`).
- **Hover:** image scales slightly inside its frame and the caption slides up. The cursor becomes "View".
- **Click:** a **shared-element transition** (GSAP Flip) expands the image into the `/collections/:slug` detail page hero.
- **Mobile:** no pinning. A native **scroll-snap swipe carousel** with a "peek" of the next card, plus a "View the full collection" link.

### 06 · From Sketch to Seam: "The Process"
- Ivory. **Sticky two-column layout (desktop):** the left column (sticky) holds a large step numeral and title; the right column scrolls through the five steps, each with an image and a short paragraph. The **gold thread** draws down a vertical line connecting the steps as you scroll (the Thread motif's main appearance). Step images swap with a vertical veil.
  1. **Consultation**: your occasion, your vision, your budget.
  2. **Design & Cloth**: sketches, fabric selection, swatches.
  3. **The Measure**: precise measurements taken by hand.
  4. **The Fittings**: [2–3] fittings to refine every line.
  5. **The Reveal**: collection, final press, the moment.
- Include **typical timeline** (e.g. "Bridal: from 12 weeks · Occasion: from 3 weeks") to answer the most common question early.
- **Mobile:** a vertical timeline. The thread runs down the left edge, and steps fade and rise in individually.

### Interlude: "Cloth"
- A full-bleed macro image or video of fabric (lace, silk) with deep parallax and one line of serif italic text over it. No interaction, just a breath between chapters. About 70svh.

### 07 · In Their Words: "Testimonials"
- Linen. **One testimonial at a time**: a huge italic serif quote (`quote` token) with an oversized decorative opening quotation mark in `gold` at 10% opacity behind it. Below it are the client name, occasion and a small circular portrait (with consent).
- Text changes with a line-by-line mask transition. Controls are `Prev / 02 of 06 / Next` with a thin progress line. **No autoplay by default** (or a slow 9s cycle that pauses on hover/focus and is disabled under reduced motion).
- Optional: a row of 3–5 small "worn by" photos of clients in their garments, which is strong proof for tailoring.

### 08 · Begin Your Garment: "Booking"
- **Ink background**, continuing straight into the footer as one dark ending.
- Left: an `h1` reading *Begin your garment.* and a short promise ("Tell us about your occasion. We reply within [hours] on WhatsApp.").
- Right: a **guided enquiry** of 4 quick fields shown as chips/inputs: *Occasion* (Wedding / Event / Everyday / Traditional / Alteration), *Needed by* (month picker), *Garment idea* (short text), *Your name*. The submit button **"Continue on WhatsApp"** composes a prefilled message and opens `wa.me/[number]?text=…`. There is no backend and nothing is lost, and the client gets a well-structured first message.
- Beneath: direct WhatsApp link, phone, email, studio address with a "Get directions" link, hours, and an "appointments only" note if relevant.

### Footer
- A huge cropped **BLESSING** wordmark across the bottom edge (only the top ~70% visible, extending past the viewport like the hero). A slow parallax lifts it into view.
- Columns: Visit (address, hours) · Contact · Follow (Instagram, TikTok, Facebook, Pinterest) · Pages. Legal line, credit line and back-to-top (thread motif).

### Persistent UI
- **Header:** monogram left; `Menu` and a `Book a Fitting` text-button right. Transparent over the hero, then solid `ivory` (or `ink` on dark chapters, switching automatically) with a hairline. **Hides on scroll down and returns on scroll up.**
- **Menu overlay:** two ink panels drop like curtains (staggered 80ms), then large serif links rise from masks: `01 Home · 02 Collections · 03 Atelier · 04 Services · 05 Book`. On desktop, hovering a link shows a matching image on the right half. Contact details and socials sit at the bottom. Focus is trapped and Esc closes it.
- **WhatsApp float (mobile + desktop):** a small ink circle bottom-right, shown after the hero and hidden while the Booking chapter is in view (no duplicate CTAs). On mobile this becomes the sticky bottom bar instead.

### Inner pages (summary)
- **/collections:** a filter row (All · Bridal · Evening · Traditional · Everyday · Menswear) with a FLIP-animated re-layout. Editorial grid with mixed spans, not uniform masonry.
- **/collections/:slug:** full-bleed hero (Flip target) → title, occasion, fabric, story paragraph → detail gallery (a lightbox on click, swipeable on mobile) → *"Commission something similar"* (WhatsApp prefilled with the look's name) → next look teaser.
- **/atelier:** extended founder story, studio photographs, values, the full process, press/awards.
- **/services:** every service in depth, pricing guidance ("from [x]"), timelines, what's included (number of fittings), deposit policy, FAQ accordion.
- **/bespoke:** an expanded version of the booking chapter plus "What to bring to your first consultation" and FAQ.
- **/contact:** map (a static styled image linking to Google Maps, which is lighter than an embed), hours, channels.

---

## 5. Animation & Interaction Strategy

### 5.1 Principles
1. **Every motion is a craft gesture.** Veil, thread or measure. If an animation can't be justified by one of the three motifs, cut it.
2. **Slow in, settle softly.** Luxury feels unhurried. Nothing bounces, overshoots, spins or flashes.
3. **Reveal once.** Entrance animations play once, not every time an element scrolls back into view. Scroll-*scrubbed* effects (parallax, thread, word reveals) are the exception.
4. **Content is never hidden behind motion.** If JS fails or motion is reduced, everything is visible and readable.
5. **One signature moment per chapter**, never three competing ones.

### 5.2 Motion tokens

| Token | Value | Use |
|---|---|---|
| `ease-silk` | `cubic-bezier(0.22, 1, 0.36, 1)` (expo-out feel) | Reveals, entrances |
| `ease-drape` | `cubic-bezier(0.65, 0, 0.35, 1)` | Curtains, page transitions, menu |
| `ease-thread` | `none` (linear) | Scroll-scrubbed effects |
| `dur-micro` | 200ms | Hover colour/underline |
| `dur-short` | 450ms | Buttons, small reveals |
| `dur-base` | 900ms | Text and image reveals |
| `dur-long` | 1400ms | Hero, curtains, preloader |
| `stagger` | 60–80ms (lines), 25–35ms (letters) | Split text |

### 5.3 Technique catalogue

| Effect | Implementation | Where |
|---|---|---|
| Line/word/letter reveals | GSAP **SplitText** (lines wrapped in overflow masks) + `yPercent` 110→0 | Hero wordmark, chapter titles |
| Word-by-word scrub | SplitText words + ScrollTrigger `scrub` on opacity | Manifesto |
| Image veil reveal | `clip-path: inset(100% 0 0 0)` → `inset(0)` on the frame, and inner image scale 1.25→1.1 | All key images |
| Hero inset | `clip-path: inset()` + `border-radius: 0` scrubbed, pinned ~100vh (desktop) | Hero → Manifesto |
| Parallax | Inner image `yPercent` ±8–12 scrubbed, frame stays still | Atelier, interlude, footer wordmark |
| Horizontal gallery | Pinned section, track `x` tied to scroll; `containerAnimation` for inner parallax | Collection (desktop only) |
| Thread drawing | SVG path `stroke-dashoffset` scrubbed (DrawSVG plugin or manual) | Preloader, Process, scroll cue |
| Colour shift | ScrollTrigger toggles CSS variables on `<body>` (`--bg`, `--fg`) with a 700ms transition | Into/out of ink chapters; header adapts |
| Hover image follow | `gsap.quickTo` x/y with ~0.6s lag | Services list (fine pointer only) |
| Shared-element transition | GSAP **Flip** between gallery thumbnail and detail hero | Collection → Look page |
| Page transitions | Ink curtain down (`ease-drape`, 600ms) → route swap → curtain up; scroll reset | All route changes |
| Magnetic CTA | Subtle ±6px pull on the primary CTA | Booking button only (desktop) |

### 5.4 Smooth scrolling
- **Lenis** drives smooth scrolling on **desktop/fine-pointer devices only**, synced to the GSAP ticker (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add`). On touch devices, **native scrolling is kept** (`syncTouch: false`), because users expect native momentum on phones and it performs better.
- Anchor links, the menu and back-to-top use `lenis.scrollTo` with `ease-drape`.
- Lenis is paused while the menu or lightbox is open.

### 5.5 Responsive motion (via `gsap.matchMedia`)

| Behaviour | Desktop ≥1024 | Tablet | Mobile <640 |
|---|---|---|---|
| Smooth scroll | Lenis | Native | Native |
| Pinned sections | Hero inset, Collection, Process | Process only | None |
| Horizontal gallery | Scroll-driven | Swipe + snap | Swipe + snap |
| Parallax amplitude | ±12% | ±8% | ±5% (or off) |
| Hover effects | Full | Tap equivalents | Tap equivalents |
| Custom cursor | Yes (fine pointer) | No | No |
| Hero video | 1080p 16:9 | 720p 16:9 | 720p 9:16 |

Mobile is designed **first-class, not stripped down**: the swipe gallery, accordion services, sticky booking bar and vertical thread timeline are designed interactions in their own right.

### 5.6 Reduced motion (`prefers-reduced-motion: reduce`)
- No Lenis, no pinning, no parallax, no scrubbed effects, no preloader, no custom cursor, no magnetic button.
- Reveals become a simple 200ms opacity fade, or are fully visible immediately.
- Hero video does not autoplay. A poster image shows, with a visible play control.
- Page transitions become an instant swap or a 150ms fade.
- Testimonials never auto-advance.
- Implemented centrally: a `useReducedMotion()` context plus a `gsap.matchMedia` condition, so components don't each re-implement it.

### 5.7 Performance rules for animation
- Animate **only `transform`, `opacity`, `clip-path`**. Never `top/left/width/height` or filters on large images.
- Use `will-change` only while an animation is active, set and removed by GSAP.
- Use `ScrollTrigger.batch()` for repeated reveals instead of one trigger per element.
- Create triggers lazily per section and **always clean up** with `useGSAP()` scoping in React.
- Call `ScrollTrigger.refresh()` after fonts load (`document.fonts.ready`) and after hero media is ready, to avoid misaligned pins.
- Use `ScrollTrigger.config({ ignoreMobileResize: true })` and `svh` units to prevent jumps when the mobile address bar shows or hides.
- Pause video when off-screen (IntersectionObserver).

---

## 6. Technical Architecture

### 6.1 Stack

| Concern | Choice | Why |
|---|---|---|
| Build | **Vite** | Fast dev server, simple config |
| UI | **React 19 + TypeScript** (strict) | As requested; typed content models |
| Routing / rendering | **React Router v7** with **static prerendering** of every route | A plain SPA is weak for SEO and first paint. Prerendered HTML gives fast LCP and indexable pages, and still deploys as static files |
| Styling | **Tailwind CSS v4** (CSS-first `@theme` tokens) | Design tokens from §3 defined once as CSS variables, usable in both Tailwind and GSAP |
| Animation | **GSAP 3** + `@gsap/react` (`useGSAP`), **ScrollTrigger, SplitText, Flip, DrawSVG** | GSAP and all its plugins are free to use, including commercially |
| Smooth scroll | **Lenis** | Lightweight, works well with ScrollTrigger |
| Images | **vite-imagetools** (or a `sharp` build script) → AVIF + WebP, responsive `srcset`, LQIP | Automated optimisation at build time |
| Fonts | **@fontsource-variable** (Cormorant Garamond, Jost), self-hosted, Latin subset | No third-party font requests; preload display font |
| Forms | None server-side; the enquiry composes a WhatsApp deep link | Matches how the client works today; zero maintenance |
| Analytics | **Plausible** (cookieless) or GA4 with consent | Track WhatsApp clicks by source chapter |
| Hosting | **Vercel / Netlify / Cloudflare Pages** | Static deploy, global CDN, preview URLs for client review |
| Quality | ESLint, Prettier, **Playwright** smoke tests, **axe** a11y checks, **Lighthouse CI** budgets | Prevents regressions as animation grows |

### 6.2 Project structure

```
src/
├── app/
│   ├── root.tsx                 # Html shell, providers, header/footer, transitions
│   └── routes/                  # home, collections, look.$slug, atelier, services, bespoke, contact, 404
├── components/
│   ├── layout/                  # Header, MenuOverlay, Footer, WhatsAppFloat, MobileBookBar
│   ├── sections/home/           # Hero, Manifesto, Atelier, Offering, Collection, Process, Interlude, Testimonials, Booking
│   ├── motion/                  # SplitReveal, VeilImage, Parallax, ThreadLine, PinnedHorizontal, PageCurtain, Cursor
│   └── ui/                      # Button, TextLink, ChapterMarker, TickRuler, Picture, VideoLoop, Accordion, Lightbox
├── providers/
│   ├── SmoothScrollProvider.tsx # Lenis + GSAP ticker sync + pause/resume API
│   └── MotionProvider.tsx       # reduced-motion context, gsap.matchMedia breakpoints, plugin registration
├── hooks/                       # useReducedMotion, useLenis, useBreakpoint, useInView
├── content/                     # site.ts, services.ts, looks.ts, process.ts, testimonials.ts (typed data)
├── lib/
│   ├── whatsapp.ts              # buildWhatsAppLink(template, fields), message templates
│   ├── seo.ts                   # meta + JSON-LD helpers
│   └── motion-tokens.ts         # easings/durations shared with CSS
├── styles/
│   ├── tokens.css               # @theme: colours, type scale, spacing, easings
│   └── global.css
└── assets/
    ├── images/                  # source images (optimised at build)
    ├── video/                   # pre-encoded hero/interlude clips
    └── svg/                     # monogram, thread paths, icons
```

### 6.3 Content model (typed, editable without touching components)

```ts
type Look = {
  slug: string; title: string; category: 'bridal' | 'evening' | 'traditional' | 'everyday' | 'menswear';
  year: number; fabric?: string; story: string;
  cover: ImageRef; gallery: ImageRef[]; featured: boolean; whatsappTemplate?: string;
};
type Service = { id: string; name: string; summary: string; details: string;
  timeline?: string; priceFrom?: string; image: ImageRef; };
type Testimonial = { quote: string; name: string; occasion: string; portrait?: ImageRef; consent: true };
```

Phase 2 can swap `content/*.ts` for a headless CMS (e.g. Sanity) with the same types, so the client can add looks without a developer.

### 6.4 WhatsApp integration
- `wa.me/<E.164 number without +>?text=<encodeURIComponent(message)>`. This works on mobile app, desktop app and WhatsApp Web.
- Per-context templates, for example:
  `Hello Blessing, I'd like to enquire about a bridal gown. Needed by: June 2027. Idea: ivory lace with long sleeves. My name is Ama.`
- Each CTA carries a `data-source` (hero / service-bridal / look-amara / booking-form) recorded as an analytics event, so the client can see which chapters convert.
- Optional later: a WhatsApp Business catalogue link and the Business profile.

### 6.5 Performance budget (mid-range Android, 4G)

| Metric | Target |
|---|---|
| LCP | < 2.5s (hero poster image is the LCP element, preloaded) |
| CLS | < 0.05 (all media have fixed aspect ratios) |
| INP | < 200ms |
| Initial JS (gzip) | < 160KB (GSAP core + ScrollTrigger ≈ 45KB; route-split the rest) |
| Hero poster | AVIF < 180KB |
| Hero video | < 2.5MB desktop, < 1.5MB mobile; H.264 MP4 + WebM; loaded after first paint |
| Portfolio images | Lazy-loaded below the fold, `sizes` set correctly, max 2400px source width |

### 6.6 SEO & accessibility
- **SEO:** per-route titles and descriptions, Open Graph images per look, `sitemap.xml`, `robots.txt`, canonical URLs, **JSON-LD `LocalBusiness`/`ClothingStore`** with address, hours, phone and geo, plus `ImageObject` for looks. Link the Google Business Profile. Use real text headings, never words baked into images.
- **Accessibility (WCAG 2.2 AA):** semantic landmarks, skip link, visible gold focus ring (2px `gold-ink` outline with offset), keyboard-operable gallery, lightbox and menu (focus trap, Esc), 44px tap targets, alt text for every look written as fashion description, captions/aria for video, colour contrast checked against the tokens in §3.1, and split text keeping an accessible label (`aria-label` on the parent, children `aria-hidden`).

### 6.7 Build phases (once assets arrive)
1. **Foundation:** scaffolding, tokens, fonts, providers (Lenis/GSAP/reduced motion), layout shell, header/menu, routing, prerender, deploy pipeline.
2. **Homepage static:** all chapters fully responsive *without motion*, using real content. Client review of layout and copy.
3. **Motion layer:** hero sequence, reveals, parallax, pinned gallery, process thread, page transitions. Tune on real devices.
4. **Inner pages:** collections + Flip transition, look detail, atelier, services, bespoke, contact.
5. **Polish & launch:** image/video optimisation, Lighthouse/axe passes, cross-device QA (iOS Safari, Android Chrome, desktop browsers), SEO, analytics, domain.

Building motion on top of a finished static layout (step 2 before step 3) guarantees the site works with motion off and keeps mobile solid.

---

## 7. What We Need From the Client

### 7.1 Brand & business essentials
- [ ] Logo files (SVG/AI/PDF if available), any existing brand colours/fonts. If there is no logo, confirm we may design a **wordmark + "B" monogram**.
- [ ] Founder's name, photo consent, and their story (how they started, training, what drives them). A 15-minute voice note is ideal.
- [ ] Year established, city/location, and whether the studio is visitable (appointment-only?).
- [ ] **WhatsApp number(s)** in international format, and whether it's a WhatsApp Business account.
- [ ] Phone, email, physical address, Google Maps link, opening hours.
- [ ] Social handles (Instagram, TikTok, Facebook, Pinterest, YouTube).
- [ ] Domain name (existing or to buy) and who controls DNS.
- [ ] Preferred site language(s), and whether a second language is needed.

### 7.2 Services & practical details
- [ ] Full list of services. Confirm: bridal, bridesmaids, evening/occasion, traditional/cultural attire (which traditions or fabrics, e.g. lace, Ankara, kitenge, aso-ebi?), everyday/workwear, menswear, children's, alterations, ready-to-wear?
- [ ] Short description of each and the signature or bestselling item.
- [ ] Pricing approach: show "from" prices, ranges, or "on consultation"?
- [ ] Typical turnaround per service, rush-order policy, number of fittings included.
- [ ] Deposit/payment policy, whether clients bring their own fabric or the studio sources it, and remote/international orders (measurement guide?).
- [ ] Top 8–10 questions clients ask on WhatsApp (these become the FAQ).
- [ ] Expected WhatsApp reply time to promise on the site.

### 7.3 Portfolio & proof
- [ ] **12–30 best finished pieces**, highest-resolution originals (not WhatsApp/Instagram-compressed copies). For each: name or nickname, category, occasion, fabric, year, and a one-line story.
- [ ] **Written permission** from clients shown in photos.
- [ ] 6–10 **testimonials** with name (or initials), occasion, and permission. Client photos wearing the garment are ideal. Screenshots of real WhatsApp/Google reviews are fine as source material.
- [ ] Any press features, awards, collaborations, celebrity/notable clients, fashion shows.
- [ ] Numbers for the proof strip (years in practice, garments made, brides dressed).

### 7.4 Photography & video
If current photography is inconsistent, **a half-day editorial shoot is the single highest-impact investment** in this project. Suggested shot list:
- [ ] Hero video: 3–4 clips, 6–10s, 50/60fps, shot both horizontal **and** vertical (fabric falling, dress turning, scissors through cloth, a hand along a hem).
- [ ] Founder: an environmental portrait at the cutting table, plus a candid shot at work.
- [ ] Hands & tools: chalk marks, pinning on a dress form, measuring tape, needle and thread, sewing machine close-up.
- [ ] Fabric macros: lace, silk, beading, embroidery, selvedge, bolts on shelves.
- [ ] 6–10 finished looks on models or real clients: full-length + 2 detail shots each, in consistent window light.
- [ ] Studio space: wide establishing shots, the fitting area, mirrors, rails.
- [ ] Process stills matching the 5 steps (consultation, sketching/swatches, measuring, fitting, final reveal).

### 7.5 Decisions to confirm
- [ ] Is **bridal** the main revenue line? If yes, it leads the Services list and may get its own landing page.
- [ ] Do they want to manage the portfolio themselves (→ CMS in phase 2)?
- [ ] Analytics preference and any cookie/consent requirements in their region.
- [ ] Budget for licensed fonts (optional upgrade, §3.2) and for a photoshoot.
- [ ] Launch date or any key date (e.g. before wedding season) to plan backwards from.
