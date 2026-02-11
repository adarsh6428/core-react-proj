import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@nvest-solutions/common-react-components/style.css'
import '@/i18n'
import '@/index.css'
import App from '@/App.tsx'

const root = document.getElementById('root')
if (!root) throw new Error('Root element not found')

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>
)
