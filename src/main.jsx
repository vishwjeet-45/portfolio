import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
// Fonts are self-hosted (bundled from npm) instead of Google Fonts: no
// render-blocking third-party stylesheet, and only the needed subsets load.
import '@fontsource-variable/manrope'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './index.css'
import App from './App.jsx'
import { ContentProvider } from './context/ContentContext.jsx'
import { installClickTracking } from './track'

const app = (
  <StrictMode>
    <BrowserRouter>
      <ContentProvider>
        <App />
      </ContentProvider>
    </BrowserRouter>
  </StrictMode>
)

// Prerendered pages (scripts/prerender.mjs) are hydrated: React reuses the
// HTML that's already on screen instead of rebuilding it, so nothing is
// repainted and the main thread stays free. spa.html (admin, pages added
// after the last deploy) has an empty root and is rendered normally.
const root = document.getElementById('root')
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)

// CV download / WhatsApp / email / phone / demo clicks → Admin → Analytics.
installClickTracking()
