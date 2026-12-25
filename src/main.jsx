import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { applyTheme } from './theme'
import './index.css'

// Tokens are applied before the first render to avoid a flash of default
// colors (App re-applies them whenever the theme changes).
applyTheme('blue')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
