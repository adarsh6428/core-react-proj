import { Link } from 'react-router'

import { Button } from '@/components/button'
import { InfoBox } from '@/components/info-box'
import { ReadMore } from '@/components/read-more'
import { Chip } from '@/components/chip'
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
        'Component Library',
        'Dark/Light Theme',
        'Internationalization',
        'Type-Safe Routing',
        'Lazy Loading',
        'Responsive Design',
    ]

    return (
        <div className="space-y-8 max-w-4xl">
            {/* Header */}
            <div className="space-y-4">
                <h2 className="text-4xl font-bold">About This Project</h2>
                <p className="text-lg text-muted-foreground">
                    A modern React component library and application built with
                    cutting-edge web technologies
                </p>
            </div>

            {/* Project Overview */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold flex items-center gap-2">
                        <CodeIcon />
                        Project Overview
                    </h3>
                </div>

                <div className="prose max-w-none">
                    <ReadMore maxChars={300}>
                        This project is a comprehensive React component library
                        designed for building modern insurance applications. It
                        features a complete set of reusable UI components built
                        with TypeScript and Tailwind CSS, following best
                        practices for accessibility, performance, and developer
                        experience. The library includes form components,
                        navigation elements, content components, and interactive
                        widgets. Each component is fully documented in
                        Storybook and comes with extensive examples and usage
                        guidelines. The project also demonstrates advanced
                        patterns like lazy loading, code splitting, and
                        internationalization support.
                    </ReadMore>
                </div>
            </section>

            {/* Tech Stack */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">Technology Stack</h3>
                </div>

                <div className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                        <Chip key={tech} variant="outlined">
                            {tech}
                        </Chip>
                    ))}
                </div>

                <InfoBox variant="info" icon={<InfoIcon />} title="Modern Stack">
                    Built with the latest stable versions of React, TypeScript,
                    and other cutting-edge technologies to ensure optimal
                    performance and developer experience.
                </InfoBox>
            </section>

            {/* Features */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">Key Features</h3>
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
                        Component Library
                    </h3>
                </div>

                <div className="space-y-3">
                    <p className="text-muted-foreground">
                        The library includes components organized by phase:
                    </p>

                    <div className="space-y-2 ml-4">
                        <div>
                            <h4 className="font-semibold">Phase 1-2: Forms</h4>
                            <p className="text-sm text-muted-foreground">
                                TextField, Textarea, Checkbox, Radio
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                Phase 3-4: Navigation & Feedback
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                Button, Menu, Modal, Tooltip
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                Phase 5: Advanced UI
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                Tabs, Stepper, Accordion, Sidebar, Toggle, Chip
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold">
                                Phase 6: Content Components
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                InfoBox, ReadMore, Truncate
                            </p>
                        </div>
                    </div>
                </div>

                <InfoBox
                    variant="success"
                    title="Explore Components"
                    action={
                        <Link to={PATHS.COMPONENTS}>
                            <Button size="sm" variant="outlined">
                                View All
                            </Button>
                        </Link>
                    }
                >
                    Visit the Components page to see interactive demos and
                    examples of all available components.
                </InfoBox>
            </section>

            {/* Architecture */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">Architecture</h3>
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
                <h3 className="text-2xl font-bold">Ready to Explore?</h3>
                <p className="text-muted-foreground">
                    Check out the dashboard and component showcase
                </p>
                <div className="flex justify-center gap-3">
                    <Link to={PATHS.DASHBOARD}>
                        <Button variant="contained">Go to Dashboard</Button>
                    </Link>
                    <Link to={PATHS.COMPONENTS}>
                        <Button variant="outlined">View Components</Button>
                    </Link>
                </div>
            </section>
        </div>
    )
}
