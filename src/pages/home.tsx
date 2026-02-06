import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Button } from '@/components/button'
import { InfoBox } from '@/components/info-box'
import { PATHS } from '@/routes/paths'
import { RocketIcon } from '@/utils/icons'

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
                    {t(
                        'A modern React component library built with TypeScript, Tailwind CSS, and best practices'
                    )}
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
                {t(
                    'This is a component library showcase. Navigate to different pages using the buttons above or create your own navigation menu.'
                )}
            </InfoBox>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('Rich Component Library')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t(
                            'Complete set of UI components including forms, navigation, and content elements'
                        )}
                    </p>
                </div>
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('Type-Safe Routing')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t(
                            'React Router v7 with TypeScript for type-safe navigation'
                        )}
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
                <h2 className="text-2xl font-semibold mb-6">
                    {t('Quick Links')}
                </h2>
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
                        <h3 className="font-semibold mb-1">
                            {t('Components')}
                        </h3>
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
