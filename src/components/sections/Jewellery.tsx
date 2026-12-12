import { chapterNum } from '../../content/site'
import { jewellery, jewelleryIntro, type JewelleryPiece } from '../../content/jewellery'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { cn } from '../../lib/cn'
import { ChapterMarker } from '../ui/ChapterMarker'
import { RevealText } from '../ui/RevealText'
import { Media } from '../ui/Media'
import { ArrowUpRight, WhatsApp } from '../ui/Icons'

function Piece({ piece, index, sizes, lead }: { piece: JewelleryPiece; index: number; sizes: string; lead?: boolean }) {
  return (
    <figure className="group">
      <Media slot={piece.slot} reveal parallax={lead ? 8 : 5} zoom sizes={sizes} />
      {/* Narrow phone columns stack the number above the name */}
      <figcaption className={cn('mt-5 gap-x-2', lead ? 'grid grid-cols-[3rem_1fr]' : 'sm:grid sm:grid-cols-[3rem_1fr]')}>
        <span className={cn('label pt-1 lining-nums text-gold-ink', !lead && 'mb-2 block sm:mb-0')}>{String(index + 1).padStart(2, '0')}</span>
        <div>
          <h3 className={cn('font-serif leading-tight', lead ? 'text-[1.75rem] md:text-[2.125rem]' : 'text-xl md:text-2xl')}>{piece.name}</h3>
          <p className={cn('mt-2 max-w-sm text-caption text-stone', !lead && 'hidden sm:block')}>{piece.description}</p>
          <a
            href={whatsappLink(messages.jewellery(piece.name))}
            target="_blank"
            rel="noopener noreferrer"
            data-source={`jewellery-${piece.slot}`}
            className="label link-draw mt-4 inline-flex min-h-11 items-center gap-1.5"
          >
            {lead ? 'Ask about this piece' : (
              <>
                <span className="sm:hidden">Enquire</span>
                <span className="hidden sm:inline">Ask about this piece</span>
              </>
            )}
            <ArrowUpRight size={12} />
            <span className="sr-only">: {piece.name} (opens WhatsApp)</span>
          </a>
        </div>
      </figcaption>
    </figure>
  )
}

/**
 * The Jewellery
 * Necklaces, bracelets, earrings and sets: one lead piece, the rest in a
 * staggered pair of columns that drift at slightly different speeds. Every
 * piece opens a WhatsApp enquiry naming it. Content: src/content/jewellery.ts.
 */
export function Jewellery() {
  const [lead, ...rest] = jewellery
  if (!lead) return null
  const columns = [rest.filter((_, i) => i % 2 === 0), rest.filter((_, i) => i % 2 === 1)]

  return (
    <section id="jewellery" data-theme="light" className="section-y relative overflow-hidden bg-linen">
      <div className="page">
        <div className="grid-page items-end gap-y-8">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <ChapterMarker num={chapterNum('jewellery')} title="The Jewellery" />
            <RevealText as="h2" by="words" className="mt-8 text-h1">
              Finishing <em className="text-gold-ink">touches.</em>
            </RevealText>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9">
            <p data-reveal className="text-lead text-stone">
              {jewelleryIntro}
            </p>
            <a
              data-reveal
              href={whatsappLink(messages.service('jewellery'))}
              target="_blank"
              rel="noopener noreferrer"
              data-source="jewellery-section"
              className="btn mt-8"
            >
              <WhatsApp size={16} /> Enquire about jewellery
            </a>
          </div>
        </div>

        <div className="grid-page mt-16 gap-y-14 md:mt-24">
          <div className="col-span-4 md:col-span-4 lg:col-span-5" data-parallax="-3">
            <Piece piece={lead} index={0} lead sizes="(min-width: 1024px) 38vw, (min-width: 768px) 46vw, 92vw" />
          </div>
          {columns.map((col, c) => (
            <ul
              key={c}
              data-parallax={c === 0 ? '2' : '5'}
              className={cn(
                'col-span-2 flex flex-col gap-14 md:col-span-2 lg:col-span-3',
                c === 0 ? 'lg:col-start-7' : 'mt-20 md:mt-32 lg:col-start-10',
              )}
            >
              {col.map((piece) => (
                <li key={piece.slot}>
                  <Piece piece={piece} index={jewellery.indexOf(piece)} sizes="(min-width: 1024px) 22vw, (min-width: 768px) 22vw, 45vw" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
