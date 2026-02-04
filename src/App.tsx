import { RouterProvider } from 'react-router'

import { LanguageProvider } from '@/context/language'
import { ThemeProvider } from '@/context/theme'
import { router } from '@/routes'

export default function App() {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <RouterProvider router={router} />
            </LanguageProvider>
        </ThemeProvider>
    )
}
