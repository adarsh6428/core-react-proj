import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/button'
import { InfoBox } from '@/components/info-box'
import { PATHS } from '@/routes/paths'

// Simple inline SVG icon
function RocketIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M4.5 16.5c-1.5 1.25-2 5-2 5s3.75-.5 5-2c.625-.625 1-1.125 1-1.125L6 16.5z" />
            <path d="M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z" />
            <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
    )
}

export default function HomePage() {
    const { t } = useTranslation()

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <div className="text-center space-y-6 py-12">
                <div className="flex justify-center mb-6">
                    <div className="p-6 bg-primary/10 rounded-full text-primary">
                        <RocketIcon />
                    </div>
                </div>
                <h1 className="text-5xl font-bold">{t('mock-proj')}</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    {t('A modern React component library built with TypeScript, Tailwind CSS, and best practices')}
                </p>
                <div className="flex justify-center gap-4 pt-4">
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="contained" size="lg">
                            {t('Explore Components')}
                        </Button>
                    </Link>
                    <Link to={PATHS.DASHBOARD}>
                        <Button variant="outlined" size="lg">
                            {t('View Dashboard')}
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Info Box */}
            <InfoBox variant="info" title={t('Welcome!')}>
                {t('This is a component library showcase. Navigate to different pages using the buttons above or create your own navigation menu.')}
            </InfoBox>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('Rich Component Library')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('Complete set of UI components including forms, navigation, and content elements')}
                    </p>
                </div>
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('Type-Safe Routing')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('React Router v7 with TypeScript for type-safe navigation')}
                    </p>
                </div>
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('Theme & i18n Support')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('Built-in dark mode and internationalization ready')}
                    </p>
                </div>
            </div>

            {/* Quick Links */}
            <div className="border-t pt-8">
                <h2 className="text-2xl font-semibold mb-6">{t('Quick Links')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link
                        to={PATHS.DASHBOARD}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">{t('Dashboard')}</h3>
                        <p className="text-sm text-muted-foreground">
                            {t('View stats, analytics, and quick actions')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.COMPONENTS}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">{t('Components')}</h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Interactive demos of all Phase 6 components')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.PROFILE}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">{t('Profile')}</h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Form examples and user settings')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.ABOUT}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">{t('About')}</h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Learn about the project and tech stack')}
                        </p>
                    </Link>
                </div>
            </div>
        </div>
    )
}
