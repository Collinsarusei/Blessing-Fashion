import { chapterNum } from '../../content/site'
import { business } from '../../config/business'
import { messages, whatsappLink } from '../../lib/whatsapp'
import { ChapterMarker } from '../ui/ChapterMarker'
import { RevealText } from '../ui/RevealText'
import { ArrowUpRight } from '../ui/Icons'
import { EnquiryForm } from './EnquiryForm'

const steps = [
  { title: 'Send your enquiry', text: 'Fill in the form. It opens WhatsApp with everything written out for you.' },
  { title: 'We arrange a time', text: 'We reply on WhatsApp to agree your appointment.' },
  { title: 'Your consultation', text: 'We talk through your ideas, take measurements and plan your garment.' },
]

/**
 * 07 · Begin
 * The appointment enquiry. Everything ends in a structured WhatsApp message;
 * there is no server and nothing to maintain. On phones the form follows the
 * invitation directly; "how it works" comes after it.
 */
export function Booking() {
  return (
    <section id="book" data-theme="dark" data-window className="section-y relative z-10 overflow-hidden bg-ink text-ivory">
      <div className="page grid-page gap-y-14 lg:gap-y-16">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <ChapterMarker num={chapterNum('book')} title="Begin" dark />
          <RevealText as="h2" className="mt-8 text-h1">
            Begin your <em className="text-gold">garment.</em>
          </RevealText>
          <p data-reveal className="mt-8 max-w-md text-lead text-mist">
            Tell us what you would like made or altered. Your enquiry opens in WhatsApp, written out and ready to send.
            {business.replyTime && <> {business.replyTime}</>}
          </p>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
          <EnquiryForm />
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:row-start-2">
          <h3 className="label text-gold">How it works</h3>
          <ol className="mt-6 max-w-md border-t border-ivory/12">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal className="grid grid-cols-[2.5rem_1fr] border-b border-ivory/12 py-5">
                <span className="font-serif text-2xl lining-nums text-gold">{i + 1}</span>
                <div>
                  <p className="font-serif text-xl">{s.title}</p>
                  <p className="mt-1 text-caption text-mist">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-caption text-mist">
            Prefer to talk first?{' '}
            <a
              href={whatsappLink(messages.general())}
              target="_blank"
              rel="noopener noreferrer"
              data-source="booking-chat"
              className="link-draw inline-flex items-center gap-1 text-ivory"
            >
              Message us on WhatsApp <ArrowUpRight size={12} />
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
