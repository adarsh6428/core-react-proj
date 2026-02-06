import { useTranslation } from 'react-i18next'

import { Button } from '@/components/button'
import { InfoBox, INFO_BOX_VARIANTS } from '@/components/info-box'
import { ReadMore } from '@/components/read-more'
import { Truncate } from '@/components/truncate'

// Simple inline SVG icons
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

function CheckCircleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M9 12l2 2 4-4" />
        </svg>
    )
}

function AlertTriangleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <path d="M12 9v4M12 17h.01" />
        </svg>
    )
}

function XCircleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M15 9l-6 6M9 9l6 6" />
        </svg>
    )
}

const longText =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

const variantTitles: Record<string, string> = {
    info: 'Info',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
}

const variantMessages: Record<string, string> = {
    info: 'This is a info message variant demonstrating the InfoBox component.',
    success:
        'This is a success message variant demonstrating the InfoBox component.',
    warning:
        'This is a warning message variant demonstrating the InfoBox component.',
    error: 'This is a error message variant demonstrating the InfoBox component.',
}

export default function ComponentsPage() {
    const { t } = useTranslation()

    return (
        <div className="space-y-12">
            <div>
                <h2 className="text-3xl font-bold mb-2">
                    {t('Phase 6: Content Components')}
                </h2>
                <p className="text-muted-foreground mb-8">
                    {t(
                        'Showcase of InfoBox, ReadMore, and Truncate components'
                    )}
                </p>
            </div>

            {/* InfoBox Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">{t('InfoBox')}</h3>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Display contextual information with different variants'
                        )}
                    </p>
                </div>

                <div className="space-y-4">
                    {INFO_BOX_VARIANTS.map((variant) => (
                        <InfoBox
                            key={variant}
                            variant={variant}
                            icon={
                                variant === 'success' ? (
                                    <CheckCircleIcon />
                                ) : variant === 'warning' ? (
                                    <AlertTriangleIcon />
                                ) : variant === 'error' ? (
                                    <XCircleIcon />
                                ) : (
                                    <InfoIcon />
                                )
                            }
                            title={t(variantTitles[variant])}
                        >
                            {t(variantMessages[variant])}
                        </InfoBox>
                    ))}

                    <InfoBox
                        variant="warning"
                        icon={<AlertTriangleIcon />}
                        title={t('With Action Button')}
                        action={
                            <Button size="sm" variant="outlined">
                                {t('Action')}
                            </Button>
                        }
                    >
                        {t(
                            'InfoBox can include action buttons for user interactions.'
                        )}
                    </InfoBox>
                </div>
            </section>

            {/* ReadMore Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">{t('ReadMore')}</h3>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Expandable text content with "Read more" functionality'
                        )}
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('Default (150 chars)')}
                        </h4>
                        <ReadMore>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('Custom limit (100 chars)')}
                        </h4>
                        <ReadMore maxChars={100}>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('Custom button text')}
                        </h4>
                        <ReadMore
                            maxChars={120}
                            readMoreText={t('Show more')}
                            readLessText={t('Show less')}
                        >
                            {longText}
                        </ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg bg-gray-50">
                        <h4 className="font-semibold mb-2">{t('In a card')}</h4>
                        <p className="text-sm text-gray-600 mb-2">
                            {t('Article Title')}
                        </p>
                        <ReadMore maxChars={100} className="text-sm">
                            {longText}
                        </ReadMore>
                    </div>
                </div>
            </section>

            {/* Truncate Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">{t('Truncate')}</h3>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Truncate text by lines or characters with ellipsis'
                        )}
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('Line-based truncation')}
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('1 line:')}
                                </p>
                                <Truncate lines={1}>{longText}</Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('2 lines:')}
                                </p>
                                <Truncate lines={2}>{longText}</Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('Character-based truncation positions')}
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('End (default):')}
                                </p>
                                <Truncate maxChars={50} position="end">
                                    {longText}
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('Middle:')}
                                </p>
                                <Truncate maxChars={50} position="middle">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('Start:')}
                                </p>
                                <Truncate maxChars={50} position="start">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('In a table')}
                        </h4>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="px-4 py-2 text-left border">
                                            {t('Name')}
                                        </th>
                                        <th className="px-4 py-2 text-left border w-64">
                                            {t('Description')}
                                        </th>
                                        <th className="px-4 py-2 text-left border w-48">
                                            {t('Path')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="px-4 py-2 border">
                                            InfoBox
                                        </td>
                                        <td className="px-4 py-2 border">
                                            <Truncate lines={2}>
                                                {longText}
                                            </Truncate>
                                        </td>
                                        <td className="px-4 py-2 border">
                                            <Truncate
                                                maxChars={30}
                                                position="middle"
                                            >
                                                /src/components/info-box/info-box.tsx
                                            </Truncate>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
