import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router'

import { useLanguage } from '@/context/language'
import { THEMES, useTheme } from '@/context/theme'
import { PATHS } from '@/routes/paths'

export default function RootLayout() {
    const { t } = useTranslation()
    const { language, supportedLanguages, changeLanguage } = useLanguage()
    const { theme, setTheme } = useTheme()

    return (
        <div className="container mx-auto p-8">
            <header className="mb-8 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-4xl font-bold">{t('appTitle')}</h1>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                                {t('language')}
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
                                        {t(`languages.${lang}`)}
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
                </div>
                <nav className="flex gap-4 border-b pb-4">
                    <Link
                        to={PATHS.HOME}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        Home
                    </Link>
                    <Link
                        to={PATHS.PRODUCTS}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        Products
                    </Link>
                    <Link
                        to={PATHS.DASHBOARD}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        Dashboard
                    </Link>
                    <Link
                        to={PATHS.COMPONENTS}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        Components
                    </Link>
                    <Link
                        to={PATHS.PROFILE}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        Profile
                    </Link>
                    <Link
                        to={PATHS.ABOUT}
                        className="text-sm hover:text-primary transition-colors"
                    >
                        About
                    </Link>
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    )
}
