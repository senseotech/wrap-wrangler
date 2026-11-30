import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-serif-display/400.css'
import '@fontsource/dm-serif-display/400-italic.css'
import '@fontsource/crimson-pro/300.css'
import '@fontsource/crimson-pro/300-italic.css'
import '@fontsource/crimson-pro/400.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/400-italic.css'
import '@fontsource/space-mono/700.css'
import './index.css'
import App from './App.jsx'
import { registerOffline } from './registerOffline.js'

// LPLWW-7: Dark mode only — always apply dark class
document.documentElement.classList.add('dark')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD) registerOffline()
