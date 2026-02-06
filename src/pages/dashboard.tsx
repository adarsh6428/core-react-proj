import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Accordion } from '@/components/accordion'
import { Button } from '@/components/button'
import { InfoBox } from '@/components/info-box'
import { Tabs } from '@/components/tabs'
import { PATHS } from '@/routes/paths'
import {
    TrendingUpIcon,
    UsersIcon,
    FileTextIcon,
    CheckCircleIcon,
} from '@/utils/icons'

export default function DashboardPage() {
    const { t } = useTranslation()

    const tabItems = [
        {
            value: 'overview',
            label: t('dashboardPage.quickNav.overview'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t('dashboardPage.quickNav.overviewContent')}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 border rounded">
                            <p className="text-sm text-muted-foreground">
                                {t('dashboardPage.quickNav.conversionRate')}
                            </p>
                            <p className="text-2xl font-bold">3.2%</p>
                        </div>
                        <div className="p-4 border rounded">
                            <p className="text-sm text-muted-foreground">
                                {t('dashboardPage.quickNav.avgSession')}
                            </p>
                            <p className="text-2xl font-bold">4:32</p>
                        </div>
                    </div>
                </div>
            ),
        },
        {
            value: 'analytics',
            label: t('dashboardPage.quickNav.analytics'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t('dashboardPage.quickNav.analyticsContent')}
                    </p>
                    <div className="p-4 border rounded bg-gray-50">
                        <p className="text-sm">
                            {t('dashboardPage.quickNav.analyticsPlaceholder')}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            value: 'reports',
            label: t('dashboardPage.quickNav.reports'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t('dashboardPage.quickNav.reportsContent')}
                    </p>
                    <Button variant="contained">
                        {t('dashboardPage.quickNav.generateReport')}
                    </Button>
                </div>
            ),
        },
    ]

    const accordionItems = [
        {
            value: '1',
            trigger: t('dashboardPage.faq.q1'),
            content: t('dashboardPage.faq.a1'),
        },
        {
            value: '2',
            trigger: t('dashboardPage.faq.q2'),
            content: t('dashboardPage.faq.a2'),
        },
        {
            value: '3',
            trigger: t('dashboardPage.faq.q3'),
            content: t('dashboardPage.faq.a3'),
        },
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold mb-2">
                    {t('dashboardPage.title')}
                </h2>
                <p className="text-muted-foreground">
                    {t('dashboardPage.subtitle')}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                            <TrendingUpIcon />
                        </div>
                        <span className="text-2xl font-bold">1,234</span>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                        {t('dashboardPage.stats.totalViews')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('dashboardPage.stats.totalViewsChange')}
                    </p>
                </div>

                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
                            <UsersIcon />
                        </div>
                        <span className="text-2xl font-bold">567</span>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                        {t('dashboardPage.stats.activeUsers')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('dashboardPage.stats.activeUsersChange')}
                    </p>
                </div>

                <div className="p-6 border rounded-lg bg-white shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg text-green-600">
                            <FileTextIcon />
                        </div>
                        <span className="text-2xl font-bold">89</span>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground">
                        {t('dashboardPage.stats.reportsGenerated')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('dashboardPage.stats.reportsGeneratedChange')}
                    </p>
                </div>
            </div>

            {/* Info Boxes */}
            <div className="space-y-4">
                <InfoBox
                    variant="success"
                    icon={<CheckCircleIcon />}
                    title={t('dashboardPage.systemStatus.title')}
                >
                    {t('dashboardPage.systemStatus.message')}
                </InfoBox>

                <InfoBox
                    variant="info"
                    title={t('dashboardPage.newFeatures.title')}
                    action={
                        <Link to={PATHS.COMPONENTS}>
                            <Button size="sm" variant="outlined">
                                {t('dashboardPage.newFeatures.viewComponents')}
                            </Button>
                        </Link>
                    }
                >
                    {t('dashboardPage.newFeatures.message')}
                </InfoBox>
            </div>

            {/* Tabs Section */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('dashboardPage.quickNav.title')}
                </h3>
                <Tabs items={tabItems} />
            </div>

            {/* FAQ Accordion */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('dashboardPage.faq.title')}
                </h3>
                <Accordion items={accordionItems} />
            </div>

            {/* Quick Actions */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('dashboardPage.quickActions.title')}
                </h3>
                <div className="flex flex-wrap gap-3">
                    <Link to={PATHS.PROFILE}>
                        <Button variant="contained">
                            {t('dashboardPage.quickActions.viewProfile')}
                        </Button>
                    </Link>
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="outlined">
                            {t('dashboardPage.quickActions.browseComponents')}
                        </Button>
                    </Link>
                    <Link to={PATHS.ABOUT}>
                        <Button variant="ghost">
                            {t('dashboardPage.quickActions.about')}
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
