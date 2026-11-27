import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import '@fontsource-variable/jetbrains-mono'
import '@fontsource/cormorant/400.css'
import '@fontsource/cormorant/400-italic.css'
import '@fontsource/cormorant/500.css'
import '@fontsource/cormorant/600.css'
import '@fontsource/cormorant/700.css'
import '@/styles/global.scss'

import { registerGsap } from '@/lib/gsap'
import App from '@/app/App'

registerGsap()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
