import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { ContentProvider } from './context/ContentContext.jsx'

// The served HTML is prerendered for crawlers (scripts/prerender.mjs); the app
// renders fresh on top of it with the same initial content, so nothing shifts.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ContentProvider>
        <App />
      </ContentProvider>
    </BrowserRouter>
  </StrictMode>,
)
