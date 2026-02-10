import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'

import { useLanguage } from '@/context/language'
import { THEMES, useTheme } from '@/context/theme'

export default function RootLayout() {
    const { t } = useTranslation()
    const { language, supportedLanguages, changeLanguage } = useLanguage()
    const { theme, setTheme } = useTheme()

    return (
        <div className="container mx-auto p-8">
            <header className="mb-8 flex items-center justify-between">
                <h1 className="text-4xl font-bold">{t('mock-proj')}</h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                            {t('Language')}
                        </span>
                        <select
                            value={language}
                            onChange={(e) =>
                                changeLanguage(
                                    e.target.value as typeof language
                                )
                            }
                            className="w-32 rounded border border-border bg-background px-3 py-2 text-sm"
                        >
                            {supportedLanguages.map((lang) => (
                                <option key={lang} value={lang}>
                                    {lang === 'en'
                                        ? 'English'
                                        : lang === 'hi'
                                          ? 'हिन्दी'
                                          : 'العربية'}
                                </option>
                            ))}
                        </select>
                    </div>
                    <select
                        value={theme}
                        onChange={(e) =>
                            setTheme(e.target.value as typeof theme)
                        }
                        className="rounded border border-border bg-background px-3 py-2 text-sm capitalize"
                    >
                        {THEMES.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </div>
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    )
}
