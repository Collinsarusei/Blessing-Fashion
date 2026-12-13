import { useState } from 'react'
import { chapterNum } from '../../content/site'
import { storeCategories, storeIntro, storeItems, type StoreItem } from '../../content/store'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { cn } from '../../lib/cn'
import { ChapterMarker } from '../ui/ChapterMarker'
import { RevealText } from '../ui/RevealText'
import { Media } from '../ui/Media'
import { ArrowUpRight, WhatsApp } from '../ui/Icons'

const filters = [
  { id: 'all', label: 'All', count: storeItems.length },
  ...storeCategories.map((c) => ({ ...c, count: storeItems.filter((i) => i.category === c.id).length })).filter((c) => c.count > 0),
]

function Product({ item, index }: { item: StoreItem; index: number }) {
  return (
    <figure className="group">
      {/* Uniform 3:4 frames keep the shop grid even; the slot's focal point sets the crop */}
      <Media slot={item.slot} ratio="3:4" zoom sizes="(min-width: 1024px) 23vw, (min-width: 768px) 30vw, 46vw" />
      <figcaption className="mt-4">
        <span className="label lining-nums text-gold-ink">{String(index + 1).padStart(2, '0')}</span>
        <h3 className="mt-1 font-serif text-xl leading-tight md:text-2xl">{item.name}</h3>
        <p className="mt-2 hidden max-w-xs text-caption text-stone sm:block">{item.description}</p>
        <a
          href={whatsappLink(messages.store(item.name))}
          target="_blank"
          rel="noopener noreferrer"
          data-source={`store-${item.slot}`}
          className="label link-draw mt-3 inline-flex min-h-11 items-center gap-1.5"
        >
          Order on WhatsApp <ArrowUpRight size={12} />
          <span className="sr-only">: {item.name} (opens WhatsApp)</span>
        </a>
      </figcaption>
    </figure>
  )
}

/**
 * Our Store
 * Ready-made pieces from the shop, in an even grid with category filters.
 * Every piece opens a WhatsApp order enquiry naming it.
 * Content: src/content/store.ts.
 */
export function Store() {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? storeItems : storeItems.filter((i) => i.category === filter)
  if (!storeItems.length) return null

  return (
    <section id="store" data-theme="light" className="section-y relative bg-ivory">
      <div className="page">
        <div className="grid-page items-end gap-y-8">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <ChapterMarker num={chapterNum('store')} title="Our Store" />
            <RevealText as="h2" by="words" className="mt-8 text-h1">
              Ready to <em className="text-gold-ink">wear.</em>
            </RevealText>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9">
            <p data-reveal className="text-lead text-stone">
              {storeIntro}
            </p>
            <a
              data-reveal
              href={whatsappLink(messages.service('the pieces in your store'))}
              target="_blank"
              rel="noopener noreferrer"
              data-source="store-section"
              className="btn mt-8"
            >
              <WhatsApp size={16} /> Ask about the store
            </a>
          </div>
        </div>

        <div className="mt-14 border-y border-ink/10 md:mt-20">
          <div
            role="group"
            aria-label="Filter the store by category"
            className="no-scrollbar -mx-[var(--page-margin)] flex gap-7 overflow-x-auto overscroll-x-contain px-[var(--page-margin)] md:mx-0 md:flex-wrap md:gap-x-10 md:px-0"
          >
            {filters.map((f) => {
              const on = f.id === filter
              return (
                <button
                  key={f.id}
                  aria-pressed={on}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'group relative flex shrink-0 items-start gap-1.5 py-5 font-serif text-xl transition-colors duration-500 md:text-[1.6rem]',
                    on ? 'text-ink' : 'text-stone hover:text-ink',
                  )}
                >
                  {f.label}
                  <sup className="label lining-nums mt-1 text-[0.625rem] text-gold-ink">{String(f.count).padStart(2, '0')}</sup>
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-700 ease-silk',
                      on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:opacity-40',
                    )}
                  />
                </button>
              )
            })}
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-16 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4 lg:gap-y-16">
          {list.map((item) => (
            <li key={item.slot}>
              <Product item={item} index={storeItems.indexOf(item)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
