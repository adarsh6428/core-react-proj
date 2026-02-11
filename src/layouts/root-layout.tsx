import { Dropdown } from '@nvest-solutions/common-react-components'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'

import { useLanguage } from '@/context/language'
import { THEMES, useTheme } from '@/context/theme'

const LANGUAGE_LABELS: Record<string, string> = {
    en: 'English',
    hi: 'हिन्दी',
    ar: 'العربية',
}

export default function RootLayout() {
    const { t } = useTranslation()
    const { language, supportedLanguages, changeLanguage } = useLanguage()
    const { theme, setTheme } = useTheme()

    const languageOptions = useMemo(
        () =>
            supportedLanguages.map((lang) => ({
                value: lang,
                label: LANGUAGE_LABELS[lang] ?? lang,
            })),
        [supportedLanguages]
    )

    const themeOptions = useMemo(
        () =>
            THEMES.map((t) => ({
                value: t,
                label: t.charAt(0).toUpperCase() + t.slice(1),
            })),
        []
    )

    return (
        <div className="container mx-auto p-8">
            <header className="mb-8 flex items-center justify-between">
                <h1 className="text-4xl font-bold">{t('mock-proj')}</h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                            {t('Language')}
                        </span>
                        <Dropdown
                            options={languageOptions}
                            value={language}
                            onChange={(val) =>
                                changeLanguage(val as typeof language)
                            }
                            size="sm"
                        />
                    </div>
                    <Dropdown
                        options={themeOptions}
                        value={theme}
                        onChange={(val) => setTheme(val as typeof theme)}
                        size="sm"
                    />
                </div>
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    )
}
