import { createContext, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { Language, LanguageContextValue } from './types'
import { SUPPORTED_LANGUAGES } from './types'
import { applyDirection, getDirection } from './utils'

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const { i18n } = useTranslation()
    const [language, setLanguage] = useState<Language>(() => {
        const saved = (localStorage.getItem('lang') as Language) ?? 'en'
        applyDirection(getDirection(saved))
        return saved
    })

    const direction = getDirection(language)

    const changeLanguage = useCallback(
        (lang: Language) => {
            i18n.changeLanguage(lang)
            setLanguage(lang)
            localStorage.setItem('lang', lang)
            applyDirection(getDirection(lang))
        },
        [i18n]
    )

    return (
        <LanguageContext
            value={{
                language,
                direction,
                supportedLanguages: SUPPORTED_LANGUAGES,
                changeLanguage,
            }}
        >
            {children}
        </LanguageContext>
    )
}
