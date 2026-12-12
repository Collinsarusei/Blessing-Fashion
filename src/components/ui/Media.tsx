import { useRef, type CSSProperties } from 'react'
import { gsap, MQ } from '../../lib/gsap'
import { useDeferredGSAP } from '../../lib/defer'
import { cn } from '../../lib/cn'
import { business } from '../../config/business'
import { cssRatio, getPhoto, getPlaceholder, getPreview, getSlot, placeholderSrc, previewSrc, previewSrcSet, srcSet } from '../../lib/media'

type MediaProps = {
  /** Slot id from src/content/media-slots.json */
  slot: string
  className?: string
  imgClassName?: string
  /** Absolutely fill the parent instead of using the slot's aspect ratio */
  fill?: boolean
  /** Override the slot's aspect ratio, e.g. "3:4" */
  ratio?: string
  sizes?: string
  priority?: boolean
  /**
   * Reveal on scroll. "up" (or true): the frame opens upward like fabric being lifted.
   * "center": the frame opens outward from a narrow window.
   */
  reveal?: boolean | 'up' | 'center'
  /** Scroll parallax of the image inside its frame, in % of frame height */
  parallax?: number
  /** CSS object-position. Defaults to the focal point set for the slot */
  position?: string
  /** Slow zoom when a parent `.group` is hovered (fine pointers only) */
  zoom?: boolean
  /** Show the PLACEHOLDER tag while no client photo exists (default true) */
  tag?: boolean
  alt?: string
  style?: CSSProperties
}

/** The PLACEHOLDER label on its own, for frames that crop or scale <Media>. */
export function PlaceholderTag({ slot, className }: { slot: string; className?: string }) {
  if (getPhoto(slot) || !business.showSetupHints) return null
  return (
    <span aria-hidden className={cn('placeholder-tag', className)} title={getSlot(slot).brief}>
      Placeholder · {slot}
    </span>
  )
}

/**
 * Every photograph on the site goes through this component. It serves, in order:
 *  1. the client's optimised photo, once processed (`npm run photos`)
 *  2. a design-preview reference image, while enabled (`npm run preview-images`)
 *  3. the generated placeholder
 * Anything but a real photo keeps its PLACEHOLDER label.
 */
export function Media({
  slot,
  className,
  imgClassName,
  fill,
  ratio,
  sizes = '100vw',
  priority,
  reveal,
  parallax,
  position,
  zoom,
  tag = true,
  alt,
  style,
}: MediaProps) {
  const frame = useRef<HTMLSpanElement>(null)
  const meta = getSlot(slot)
  const photo = getPhoto(slot)
  const preview = photo ? null : getPreview(slot)
  const placeholder = photo || preview ? null : getPlaceholder(slot)
  const lqip = (photo ?? preview)?.lqip

  useDeferredGSAP(
    () => {
      const el = frame.current
      if (!el || (!reveal && !parallax)) return
      const inner = el.querySelector<HTMLElement>('[data-media-inner]')
      const img = el.querySelector<HTMLElement>('img')
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        if (reveal) {
          const st = { trigger: el, start: 'top 88%', once: true }
          gsap.fromTo(
            el,
            { clipPath: reveal === 'center' ? 'inset(18% 22% 18% 22%)' : 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: reveal === 'center' ? 1.7 : 1.5, ease: 'expo.inOut', scrollTrigger: st },
          )
          gsap.from(img, { scale: 1.3, duration: 2, ease: 'expo.out', scrollTrigger: st })
        }
        if (parallax && inner) {
          gsap.fromTo(
            inner,
            { y: () => (-el.offsetHeight * parallax) / 100 },
            {
              y: () => (el.offsetHeight * parallax) / 100,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
            },
          )
        }
      })
      return () => mm.revert()
    },
    { scope: frame },
  )

  const bleed = parallax ? `${-parallax}%` : '0%'
  const imgProps = {
    alt: alt ?? preview?.alt ?? meta.alt,
    loading: priority ? ('eager' as const) : ('lazy' as const),
    fetchPriority: priority ? ('high' as const) : undefined,
    decoding: 'async' as const,
    className: cn('h-full w-full object-cover', imgClassName),
    style: { objectPosition: position ?? preview?.position ?? meta.position },
  }

  // Spans styled as blocks (not divs), so <Media> is valid inside buttons and links
  return (
    <span
      ref={frame}
      className={cn('block overflow-hidden bg-linen', fill ? 'absolute inset-0' : 'relative', className)}
      style={{
        aspectRatio: fill ? undefined : cssRatio(ratio ?? meta.ratio),
        backgroundImage: lqip ? `url(${lqip})` : undefined,
        backgroundSize: 'cover',
        ...style,
      }}
    >
      <span
        data-media-inner
        className={cn('absolute inset-x-0 block', zoom && 'transition-[scale] duration-[1600ms] ease-silk hover-fine:group-hover:scale-[1.06]')}
        style={{ top: bleed, bottom: bleed }}
      >
        {photo ? (
          <picture>
            <source type="image/avif" srcSet={srcSet(slot, photo, 'avif')} sizes={sizes} />
            <source type="image/webp" srcSet={srcSet(slot, photo, 'webp')} sizes={sizes} />
            <img
              {...imgProps}
              src={`/media/photos/${slot}-${photo.widths[photo.widths.length - 1]}.jpg`}
              srcSet={srcSet(slot, photo, 'jpg')}
              sizes={sizes}
              width={photo.width}
              height={photo.height}
            />
          </picture>
        ) : preview ? (
          <img {...imgProps} src={previewSrc(preview)} srcSet={previewSrcSet(preview)} sizes={sizes} width={preview.width} height={preview.height} />
        ) : placeholder ? (
          <picture>
            <source type="image/avif" srcSet={srcSet(slot, placeholder, 'avif', 'placeholders')} sizes={sizes} />
            <source type="image/webp" srcSet={srcSet(slot, placeholder, 'webp', 'placeholders')} sizes={sizes} />
            <img {...imgProps} src={placeholderSrc(slot)} width={placeholder.width} height={placeholder.height} />
          </picture>
        ) : (
          <img {...imgProps} src={placeholderSrc(slot)} />
        )}
      </span>
      {!photo && tag && business.showSetupHints && (
        <span aria-hidden className="placeholder-tag" title={meta.brief}>
          Placeholder · {slot}
        </span>
      )}
    </span>
  )
}
