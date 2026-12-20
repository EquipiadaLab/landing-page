import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import '@fontsource/anton/latin-400.css'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource/permanent-marker/latin-400.css'
import '../style.css'
import { syncDocumentMeta } from '../i18n'
import Chronicle from './Chronicle'
import './chronicle.css'

syncDocumentMeta('timeline')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Chronicle/>
    </MotionConfig>
  </StrictMode>,
)

