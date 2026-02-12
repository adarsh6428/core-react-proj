import {
    ErrorBoundary,
    Toaster,
} from '@nvest-solutions/common-react-components'
import { HelmetProvider } from 'react-helmet-async'
import { RouterProvider } from 'react-router'

import { FullScreenLoader } from '@/components/loader'
import { LanguageProvider } from '@/context/language'
import { QueryWrapper } from '@/context/query'
import { ThemeProvider } from '@/context/theme'
import { router } from '@/routes'
import { useApiLoading } from '@/services'

export default function App() {
    const isLoading = useApiLoading()

    return (
        <ErrorBoundary>
            <HelmetProvider>
                <QueryWrapper>
                    <ThemeProvider>
                        <LanguageProvider>
                            <RouterProvider router={router} />
                            <Toaster />
                        </LanguageProvider>
                    </ThemeProvider>
                </QueryWrapper>
            </HelmetProvider>
            {isLoading && <FullScreenLoader />}
        </ErrorBoundary>
    )
}
