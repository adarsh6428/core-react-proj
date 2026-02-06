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
            label: t('Overview'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t(
                            'Overview content showing key metrics and statistics.'
                        )}
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 border rounded">
                            <p className="text-sm text-muted-foreground">
                                {t('Conversion Rate')}
                            </p>
                            <p className="text-2xl font-bold">3.2%</p>
                        </div>
                        <div className="p-4 border rounded">
                            <p className="text-sm text-muted-foreground">
                                {t('Avg. Session')}
                            </p>
                            <p className="text-2xl font-bold">4:32</p>
                        </div>
                    </div>
                </div>
            ),
        },
        {
            value: 'analytics',
            label: t('Analytics'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t('Analytics data and insights.')}
                    </p>
                    <div className="p-4 border rounded bg-gray-50">
                        <p className="text-sm">
                            {t('Analytics charts and graphs would go here')}
                        </p>
                    </div>
                </div>
            ),
        },
        {
            value: 'reports',
            label: t('Reports'),
            content: (
                <div className="space-y-4">
                    <p className="text-muted-foreground">
                        {t('Generate and view reports.')}
                    </p>
                    <Button variant="contained">
                        {t('Generate New Report')}
                    </Button>
                </div>
            ),
        },
    ]

    const accordionItems = [
        {
            value: '1',
            trigger: t('What is this dashboard?'),
            content: t(
                'This is a demonstration dashboard showcasing the component library with interactive elements and sample data.'
            ),
        },
        {
            value: '2',
            trigger: t('How do I navigate?'),
            content: t(
                'Use the navigation links and tabs to explore different sections. All routes are set up with React Router.'
            ),
        },
        {
            value: '3',
            trigger: t('What components are available?'),
            content: t(
                'Visit the Components page to see all available Phase 6 components including InfoBox, ReadMore, and Truncate.'
            ),
        },
    ]

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold mb-2">{t('Dashboard')}</h2>
                <p className="text-muted-foreground">
                    {t('Welcome to your application dashboard')}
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
                        {t('Total Views')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('+12.5% from last month')}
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
                        {t('Active Users')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('+5.2% from last month')}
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
                        {t('Reports Generated')}
                    </h3>
                    <p className="text-xs text-green-600 mt-1">
                        {t('+8.1% from last month')}
                    </p>
                </div>
            </div>

            {/* Info Boxes */}
            <div className="space-y-4">
                <InfoBox
                    variant="success"
                    icon={<CheckCircleIcon />}
                    title={t('System Status')}
                >
                    {t(
                        'All systems are operational. Last checked 2 minutes ago.'
                    )}
                </InfoBox>

                <InfoBox
                    variant="info"
                    title={t('New Features Available')}
                    action={
                        <Link to={PATHS.COMPONENTS}>
                            <Button size="sm" variant="outlined">
                                {t('View Components')}
                            </Button>
                        </Link>
                    }
                >
                    {t(
                        'Check out the new Phase 6 content components: InfoBox, ReadMore, and Truncate.'
                    )}
                </InfoBox>
            </div>

            {/* Tabs Section */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('Quick Navigation')}
                </h3>
                <Tabs items={tabItems} />
            </div>

            {/* FAQ Accordion */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('Frequently Asked Questions')}
                </h3>
                <Accordion items={accordionItems} />
            </div>

            {/* Quick Actions */}
            <div className="border rounded-lg p-6 bg-white shadow-sm">
                <h3 className="text-xl font-semibold mb-4">
                    {t('Quick Actions')}
                </h3>
                <div className="flex flex-wrap gap-3">
                    <Link to={PATHS.PROFILE}>
                        <Button variant="contained">{t('View Profile')}</Button>
                    </Link>
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="outlined">
                            {t('Browse Components')}
                        </Button>
                    </Link>
                    <Link to={PATHS.ABOUT}>
                        <Button variant="ghost">{t('About')}</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
