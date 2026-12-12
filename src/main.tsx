import { StrictMode, startTransition } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App'
import { initAnalytics } from './lib/analytics'

// The intro always starts at the top of the page
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

initAnalytics()

// Rendered as a transition so React can split the first render into small
// slices instead of one long task (keeps the page responsive while it builds)
const root = createRoot(document.getElementById('root')!)
startTransition(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
