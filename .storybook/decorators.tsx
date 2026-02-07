import type { Decorator } from '@storybook/react-vite'
import { useEffect } from 'react'

import { Toaster } from '@/components/toast'
import { LanguageProvider } from '@/context/language'
import { ThemeProvider } from '@/context/theme'
import i18n from '@/i18n'

function StoryProviderWrapper({
    children,
    theme,
    locale,
}: {
    children: React.ReactNode
    theme: string
    locale: string
}) {
    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
    }, [theme])

    useEffect(() => {
        i18n.changeLanguage(locale)
    }, [locale])

    return (
        <ThemeProvider>
            <LanguageProvider>
                {children}
                <Toaster />
            </LanguageProvider>
        </ThemeProvider>
    )
}

export const withProviders: Decorator = (Story, context) => {
    const theme = context.globals.theme ?? 'light'
    const locale = context.globals.locale ?? 'en'

    return (
        <StoryProviderWrapper theme={theme} locale={locale}>
            <Story />
        </StoryProviderWrapper>
    )
}
