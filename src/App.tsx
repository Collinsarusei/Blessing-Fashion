import { useEffect } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { useScrollEffects } from './hooks/useScrollEffects'
import { SmoothScrollProvider } from './providers/SmoothScroll'
import { Preloader } from './components/layout/Preloader'
import { Header } from './components/layout/Header'
import { ChapterRail } from './components/layout/ChapterRail'
import { WhatsAppFloat } from './components/layout/WhatsAppFloat'
import { Cursor } from './components/layout/Cursor'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { Manifesto } from './components/sections/Manifesto'
import { Atelier } from './components/sections/Atelier'
import { Offering } from './components/sections/Offering'
import { Lookbook } from './components/sections/Lookbook'
import { Store } from './components/sections/Store'
import { Jewellery } from './components/sections/Jewellery'
import { Process } from './components/sections/Process'
import { Interlude } from './components/sections/Interlude'
import { Testimonials } from './components/sections/Testimonials'
import { showTestimonials } from './content/testimonials'
import { Booking } from './components/sections/Booking'
import { Visit } from './components/sections/Visit'

/**
 * Triggers were created in mount order, not page order: sort them once, and
 * re-measure when the web fonts have settled. (ScrollTrigger already refreshes
 * itself on window load, so that is not repeated here.)
 */
function useSettledRefresh() {
  useEffect(() => {
    ScrollTrigger.sort()
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])
}

export default function App() {
  useScrollEffects()
  useSettledRefresh()

  return (
    <SmoothScrollProvider>
      <a href="#main" className="skip-link label">
        Skip to content
      </a>
      <Preloader />
      <Header />
      <ChapterRail />
      {/* tabIndex -1: the skip link moves keyboard focus here, not just the scroll position */}
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Manifesto />
        <Atelier />
        <Offering />
        <Lookbook />
        <Store />
        <Jewellery />
        <Process />
        <Interlude />
        {showTestimonials && <Testimonials />}
        <Booking />
        <Visit />
      </main>
      <Footer />
      <WhatsAppFloat />
      <Cursor />
    </SmoothScrollProvider>
  )
}
