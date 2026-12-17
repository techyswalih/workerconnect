import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './obsidian.css'
import App from './App.jsx'

// Lets the site install like an app and open offline. Only on the live site, never while developing.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Service worker failed:', err))
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
