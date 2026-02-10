import { RouterProvider } from 'react-router'

import { Toaster } from '@/components/toast'
import { QueryWrapper } from '@/config/query'
import { LanguageProvider } from '@/context/language'
import { ThemeProvider } from '@/context/theme'
import { router } from '@/routes'

export default function App() {
    return (
        <QueryWrapper>
            <ThemeProvider>
                <LanguageProvider>
                    <RouterProvider router={router} />
                    <Toaster />
                </LanguageProvider>
            </ThemeProvider>
        </QueryWrapper>
    )
}
