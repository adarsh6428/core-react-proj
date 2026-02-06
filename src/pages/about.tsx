import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Button } from '@/components/button'
import { Chip } from '@/components/chip'
import { InfoBox } from '@/components/info-box'
import { ReadMore } from '@/components/read-more'
import { PATHS } from '@/routes/paths'
import { TECHNOLOGIES } from '@/utils/constants'
import { CodeIcon, InfoIcon } from '@/utils/icons'

export default function AboutPage() {
    const { t } = useTranslation()

    const features = [
        t('Component Library'),
        t('Dark/Light Theme'),
        t('Internationalization'),
        t('Type-Safe Routing'),
        t('Lazy Loading'),
        t('Responsive Design'),
    ]

    return (
        <div className="space-y-8 max-w-4xl">
            {/* Header */}
            <div className="space-y-4">
                <h2 className="text-4xl font-bold">
                    {t('About This Project')}
                </h2>
                <p className="text-lg text-muted-foreground">
                    {t(
                        'A modern React component library and application built with cutting-edge web technologies'
                    )}
                </p>
            </div>

            {/* Project Overview */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold flex items-center gap-2">
                        <CodeIcon />
                        {t('Project Overview')}
                    </h3>
                </div>

                <div className="prose max-w-none">
                    <ReadMore maxChars={300}>
                        {t(
                            'This project is a comprehensive React component library designed for building modern insurance applications. It features a complete set of reusable UI components built with TypeScript and Tailwind CSS, following best practices for accessibility, performance, and developer experience. The library includes form components, navigation elements, content components, and interactive widgets. Each component is fully documented in Storybook and comes with extensive examples and usage guidelines. The project also demonstrates advanced patterns like lazy loading, code splitting, and internationalization support.'
                        )}
                    </ReadMore>
                </div>
            </section>

            {/* Tech Stack */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('Technology Stack')}
                    </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                    {TECHNOLOGIES.map((tech) => (
                        <Chip key={tech} variant="outlined">
                            {tech}
                        </Chip>
                    ))}
                </div>

                <InfoBox
                    variant="info"
                    icon={<InfoIcon />}
                    title={t('Modern Stack')}
                >
                    {t(
                        'Built with the latest stable versions of React, TypeScript, and other cutting-edge technologies to ensure optimal performance and developer experience.'
                    )}
                </InfoBox>
            </section>

            {/* Features */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('Key Features')}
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
                        {t('Component Library')}
                    </h3>
                </div>

                <div className="space-y-3">
                    <p className="text-muted-foreground">
                        {t(
                            'The library includes components organized by phase:'
                        )}
                    </p>

                    <div className="space-y-2 ml-4">
                        <div>
                            <h4 className="font-semibold">
                                {t('Phase 1-2: Forms')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('TextField, Textarea, Checkbox, Radio')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('Phase 3-4: Navigation & Feedback')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('Button, Menu, Modal, Tooltip')}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('Phase 5: Advanced UI')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t(
                                    'Tabs, Stepper, Accordion, Sidebar, Toggle, Chip'
                                )}
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                {t('Phase 6: Content Components')}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {t('InfoBox, ReadMore, Truncate')}
                            </p>
                        </div>
                    </div>
                </div>

                <InfoBox
                    variant="success"
                    title={t('Explore Components')}
                    action={
                        <Link to={PATHS.COMPONENTS}>
                            <Button size="sm" variant="outlined">
                                {t('View All')}
                            </Button>
                        </Link>
                    }
                >
                    {t(
                        'Visit the Components page to see interactive demos and examples of all available components.'
                    )}
                </InfoBox>
            </section>

            {/* Architecture */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('Architecture')}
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
                <h3 className="text-2xl font-bold">{t('Ready to Explore?')}</h3>
                <p className="text-muted-foreground">
                    {t('Check out the dashboard and component showcase')}
                </p>
                <div className="flex justify-center gap-3">
                    <Link to={PATHS.DASHBOARD}>
                        <Button variant="contained">
                            {t('Go to Dashboard')}
                        </Button>
                    </Link>
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="outlined">
                            {t('View Components')}
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    )
}
