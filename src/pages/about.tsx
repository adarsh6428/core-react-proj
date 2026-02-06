import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Button } from '@/components/button'
import { Chip } from '@/components/chip'
import { InfoBox } from '@/components/info-box'
import { ReadMore } from '@/components/read-more'
import { PATHS } from '@/routes/paths'

// Simple inline SVG icons
function CodeIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    )
}

function InfoIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
        </svg>
    )
}

export default function AboutPage() {
    const { t } = useTranslation()

    const technologies = [
        'React 19',
        'TypeScript',
        'React Router v7',
        'Tailwind CSS v4',
        'Vite',
        'Storybook',
        'i18next',
    ]

    const features = [
        t('aboutPage.features.componentLibrary'),
        t('aboutPage.features.darkLightTheme'),
        t('aboutPage.features.internationalization'),
        t('aboutPage.features.typeSafeRouting'),
        t('aboutPage.features.lazyLoading'),
        t('aboutPage.features.responsiveDesign'),
    ]

    return (
        <div className="space-y-8 max-w-4xl">
            {/* Header */}
            <div className="space-y-4">
                <h2 className="text-4xl font-bold">{t('aboutPage.title')}</h2>
                <p className="text-lg text-muted-foreground">
                    {t('aboutPage.subtitle')}
                </p>
            </div>

            {/* Project Overview */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold flex items-center gap-2">
                        <CodeIcon />
                        {t('aboutPage.projectOverview.title')}
                    </h3>
                </div>

                <div className="prose max-w-none">
                    <ReadMore maxChars={300}>
                        {t('aboutPage.projectOverview.content')}
                    </ReadMore>
                </div>
            </section>

            {/* Tech Stack */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('aboutPage.techStack.title')}
                    </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                        <Chip key={tech} variant="outlined">
                            {tech}
                        </Chip>
                    ))}
                </div>

                <InfoBox
                    variant="info"
                    icon={<InfoIcon />}
                    title={t('aboutPage.techStack.modernStack')}
                >
                    {t('aboutPage.techStack.modernStackDesc')}
                </InfoBox>
            </section>

            {/* Features */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('aboutPage.features.title')}
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {features.map((feature) => (
                        <div
                            key={feature}
                            className="p-4 border rounded-lg bg-white shadow-sm flex items-center gap-3"
                        >
                            <div className="h-2 w-2 rounded-full bg-primary" />
                            <span className="font-medium">{feature}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Component Library */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('aboutPage.componentLib.title')}
                    </h3>
                </div>

                <div className="space-y-3">
                    <p className="text-muted-foreground">
                        {t('aboutPage.componentLib.description')}
                    </p>

                    <div className="space-y-2 ml-4">
                        <div>
                            <h4 className="font-semibold">
                                {t('aboutPage.componentLib.phase1')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('aboutPage.componentLib.phase1Desc')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('aboutPage.componentLib.phase3')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('aboutPage.componentLib.phase3Desc')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('aboutPage.componentLib.phase5')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('aboutPage.componentLib.phase5Desc')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('aboutPage.componentLib.phase6')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('aboutPage.componentLib.phase6Desc')}
                            </p>
                        </div>
                    </div>
                </div>

                <InfoBox
                    variant="success"
                    title={t('aboutPage.componentLib.exploreTitle')}
                    action={
                        <Link to={PATHS.COMPONENTS}>
                            <Button size="sm" variant="outlined">
                                {t('aboutPage.componentLib.viewAll')}
                            </Button>
                        </Link>
                    }
                >
                    {t('aboutPage.componentLib.exploreMessage')}
                </InfoBox>
            </section>

            {/* Architecture */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('aboutPage.architecture.title')}
                    </h3>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg border">
                    <pre className="text-sm overflow-x-auto">
                        {`src/
├── components/      # Reusable UI components
├── pages/          # Page components
├── routes/         # Routing configuration
├── layouts/        # Layout wrappers
├── context/        # React contexts (Theme, Language)
├── hooks/          # Custom React hooks
└── i18n/           # Internationalization`}
                    </pre>
                </div>
            </section>

            {/* Call to Action */}
            <section className="border rounded-lg p-8 bg-gradient-to-r from-blue-50 to-purple-50 text-center space-y-4">
                <h3 className="text-2xl font-bold">
                    {t('aboutPage.cta.title')}
                </h3>
                <p className="text-muted-foreground">
                    {t('aboutPage.cta.description')}
                </p>
                <div className="flex justify-center gap-3">
                    <Link to={PATHS.DASHBOARD}>
                        <Button variant="contained">
                            {t('aboutPage.cta.goToDashboard')}
                        </Button>
                    </Link>
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="outlined">
                            {t('aboutPage.cta.viewComponents')}
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    )
}
