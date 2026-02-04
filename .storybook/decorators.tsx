import { useEffect } from 'react'
import type { Decorator } from '@storybook/react-vite'

import '@/i18n'
import i18n from '@/i18n'
import { ThemeProvider } from '@/context/theme'
import { LanguageProvider } from '@/context/language'

export const withProviders: Decorator = (Story, context) => {
    const theme = context.globals.theme ?? 'light'
    const locale = context.globals.locale ?? 'en'

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark')
    }, [theme])

    useEffect(() => {
        i18n.changeLanguage(locale)
    }, [locale])

    return (
        <ThemeProvider>
            <LanguageProvider>
                <Story />
            </LanguageProvider>
        </ThemeProvider>
    )
}
