/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './app/App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
