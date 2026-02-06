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
                <h1 className="text-5xl font-bold">{t('appTitle')}</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    {t('home.subtitle')}
                </p>
                <div className="flex justify-center gap-4 pt-4">
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="contained" size="lg">
                            {t('home.exploreComponents')}
                        </Button>
                    </Link>
                    <Link to={PATHS.DASHBOARD}>
                        <Button variant="outlined" size="lg">
                            {t('home.viewDashboard')}
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Info Box */}
            <InfoBox variant="info" title={t('home.welcomeTitle')}>
                {t('home.welcomeMessage')}
            </InfoBox>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('home.richComponentLibrary')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('home.richComponentLibraryDesc')}
                    </p>
                </div>
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('home.typeSafeRouting')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('home.typeSafeRoutingDesc')}
                    </p>
                </div>
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <h3 className="text-xl font-semibold mb-2">
                        {t('home.themeI18nSupport')}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                        {t('home.themeI18nSupportDesc')}
                    </p>
                </div>
            </div>

            {/* Quick Links */}
            <div className="border-t pt-8">
                <h2 className="text-2xl font-semibold mb-6">
                    {t('home.quickLinks')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link
                        to={PATHS.DASHBOARD}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">
                            {t('home.dashboard')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('home.dashboardDesc')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.COMPONENTS}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">
                            {t('home.components')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('home.componentsDesc')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.PROFILE}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">
                            {t('home.profile')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('home.profileDesc')}
                        </p>
                    </Link>
                    <Link
                        to={PATHS.ABOUT}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-semibold mb-1">
                            {t('home.about')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('home.aboutDesc')}
                        </p>
                    </Link>
                </div>
            </div>
        </div>
    )
}
