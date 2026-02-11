import {
    ErrorBoundary,
    Toaster,
} from '@nvest-solutions/common-react-components'
import { RouterProvider } from 'react-router'

import { QueryWrapper } from '@/config/query'
import { LanguageProvider } from '@/context/language'
import { ThemeProvider } from '@/context/theme'
import { router } from '@/routes'

export default function App() {
    return (
        <ErrorBoundary>
            <QueryWrapper>
                <ThemeProvider>
                    <LanguageProvider>
                        <RouterProvider router={router} />
                        <Toaster />
                    </LanguageProvider>
                </ThemeProvider>
            </QueryWrapper>
        </ErrorBoundary>
    )
}
