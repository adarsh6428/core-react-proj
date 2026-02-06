export const SUPPORTED_LANGUAGES = ['en', 'hi', 'ar'] as const

export type Language = (typeof SUPPORTED_LANGUAGES)[number]

export type Direction = 'ltr' | 'rtl'

export interface LanguageContextValue {
    language: Language
    direction: Direction
    supportedLanguages: readonly Language[]
    changeLanguage: (lang: Language) => void
}
