import {
    Breadcrumb,
    type BreadcrumbItem,
    Dropdown,
    Sidebar,
    type SidebarSection,
    SidebarDrawer,
    useMediaQuery,
} from '@nvest-solutions/common-react-components'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    LuBlocks,
    LuFileText,
    LuHouse,
    LuInfo,
    LuLayoutDashboard,
    LuMenu,
    LuPackage,
    LuUser,
} from 'react-icons/lu'
import {
    Link,
    Outlet,
    useLocation,
    useMatches,
    useNavigate,
} from 'react-router'

import { Seo } from '@/components/seo'
import { useLanguage } from '@/context/language'
import { THEMES, useTheme } from '@/context/theme'
import type { RouteHandle } from '@/routes'
import { PATHS } from '@/routes/paths'

const LANGUAGE_LABELS: Record<string, string> = {
    en: 'English',
    hi: 'हिन्दी',
    ar: 'العربية',
}

const PATH_LABELS: Record<string, string> = {
    dashboard: 'Dashboard',
    components: 'Components',
    about: 'About',
    profile: 'Profile',
    products: 'Products',
    quotation: 'Quotation',
}

const NAV_SECTIONS: SidebarSection[] = [
    {
        id: 'main',
        title: 'Main',
        items: [
            {
                id: PATHS.HOME,
                label: 'Home',
                icon: <LuHouse />,
            },
            {
                id: PATHS.DASHBOARD,
                label: 'Dashboard',
                icon: <LuLayoutDashboard />,
            },
            {
                id: PATHS.PRODUCTS,
                label: 'Products',
                icon: <LuPackage />,
            },
        ],
    },
    {
        id: 'tools',
        title: 'Tools',
        items: [
            {
                id: PATHS.COMPONENTS,
                label: 'Components',
                icon: <LuBlocks />,
            },
            {
                id: PATHS.QUOTATION,
                label: 'Quotation',
                icon: <LuFileText />,
            },
        ],
    },
    {
        id: 'settings',
        title: 'Settings',
        items: [
            {
                id: PATHS.PROFILE,
                label: 'Profile',
                icon: <LuUser />,
            },
            {
                id: PATHS.ABOUT,
                label: 'About',
                icon: <LuInfo />,
            },
        ],
    },
]

function useBreadcrumbItems(): BreadcrumbItem[] {
    const { pathname } = useLocation()

    return useMemo(() => {
        if (pathname === '/') return []

        const segments = pathname.split('/').filter(Boolean)
        const items: BreadcrumbItem[] = [{ label: <Link to="/">Home</Link> }]

        let path = ''
        segments.forEach((segment, index) => {
            path += `/${segment}`
            const label = PATH_LABELS[segment] ?? segment
            const isLast = index === segments.length - 1

            items.push(
                isLast ? { label } : { label: <Link to={path}>{label}</Link> }
            )
        })

        return items
    }, [pathname])
}

export default function RootLayout() {
    const { t } = useTranslation()
    const { language, supportedLanguages, changeLanguage } = useLanguage()
    const { theme, setTheme } = useTheme()
    const location = useLocation()
    const navigate = useNavigate()
    const isDesktop = useMediaQuery('(min-width: 768px)')
    const [drawerOpen, setDrawerOpen] = useState(false)
    const breadcrumbItems = useBreadcrumbItems()
    const matches = useMatches()
    const routeHandle = matches.at(-1)?.handle as RouteHandle | undefined

    const activeId = useMemo(() => {
        // Match exact path, or fall back to first segment for nested routes
        const allPaths = Object.values(PATHS)
        if (allPaths.includes(location.pathname as (typeof allPaths)[number])) {
            return location.pathname
        }
        const firstSegment =
            '/' + location.pathname.split('/').filter(Boolean)[0]
        return firstSegment
    }, [location.pathname])

    const handleNavSelect = (id: string) => {
        navigate(id)
        setDrawerOpen(false)
    }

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
        <div className="flex min-h-screen">
            <Seo
                title={routeHandle?.title}
                description={routeHandle?.description}
            />

            {/* Desktop Sidebar */}
            {isDesktop && (
                <Sidebar
                    sections={NAV_SECTIONS}
                    activeId={activeId}
                    onSelect={handleNavSelect}
                    collapsible
                    header={
                        <span className="text-lg font-bold">
                            {t('mock-proj')}
                        </span>
                    }
                    width="md"
                />
            )}

            {/* Mobile SidebarDrawer */}
            {!isDesktop && (
                <SidebarDrawer
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    title={t('mock-proj')}
                    side="left"
                    mode="flexible"
                    width="280px"
                >
                    <nav className="flex flex-col gap-1 p-2">
                        {NAV_SECTIONS.map((section) => (
                            <div key={section.id} className="mb-4">
                                {section.title && (
                                    <p className="px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
                                        {section.title}
                                    </p>
                                )}
                                {section.items.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => handleNavSelect(item.id)}
                                        className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                                            activeId === item.id
                                                ? 'bg-primary/10 font-medium text-primary'
                                                : 'text-foreground hover:bg-muted'
                                        }`}
                                    >
                                        {item.icon}
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </nav>
                </SidebarDrawer>
            )}

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-x-hidden">
                <header className="flex items-center justify-between border-b px-6 py-4">
                    <div className="flex items-center gap-3">
                        {!isDesktop && (
                            <button
                                onClick={() => setDrawerOpen(true)}
                                className="rounded-md p-2 hover:bg-muted"
                                aria-label="Open navigation"
                            >
                                <LuMenu className="h-5 w-5" />
                            </button>
                        )}
                        {!isDesktop && (
                            <h1 className="text-xl font-bold">
                                {t('mock-proj')}
                            </h1>
                        )}
                    </div>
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

                <main className="flex-1 p-6">
                    {breadcrumbItems.length > 0 && (
                        <div className="mb-6">
                            <Breadcrumb items={breadcrumbItems} size="sm" />
                        </div>
                    )}
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
