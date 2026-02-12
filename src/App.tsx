import {
    ErrorBoundary,
    Toaster,
} from '@nvest-solutions/common-react-components'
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
            <QueryWrapper>
                <ThemeProvider>
                    <LanguageProvider>
                        <RouterProvider router={router} />
                        <Toaster />
                    </LanguageProvider>
                </ThemeProvider>
            </QueryWrapper>
            {isLoading && <FullScreenLoader />}
        </ErrorBoundary>
    )
}
