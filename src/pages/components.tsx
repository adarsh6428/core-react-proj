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

export default function ComponentsPage() {
    const { t } = useTranslation()

    return (
        <div className="space-y-12">
            <div>
                <h2 className="text-3xl font-bold mb-2">
                    {t('componentsPage.title')}
                </h2>
                <p className="text-muted-foreground mb-8">
                    {t('componentsPage.subtitle')}
                </p>
            </div>

            {/* InfoBox Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('componentsPage.infoBox.title')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('componentsPage.infoBox.description')}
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
                            title={t(`componentsPage.infoBox.${variant}`)}
                        >
                            {t(`componentsPage.infoBox.${variant}Message`)}
                        </InfoBox>
                    ))}

                    <InfoBox
                        variant="warning"
                        icon={<AlertTriangleIcon />}
                        title={t('componentsPage.infoBox.withActionTitle')}
                        action={
                            <Button size="sm" variant="outlined">
                                {t('componentsPage.infoBox.action')}
                            </Button>
                        }
                    >
                        {t('componentsPage.infoBox.withActionMessage')}
                    </InfoBox>
                </div>
            </section>

            {/* ReadMore Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">
                        {t('componentsPage.readMore.title')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('componentsPage.readMore.description')}
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.readMore.default')}
                        </h4>
                        <ReadMore>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.readMore.customLimit')}
                        </h4>
                        <ReadMore maxChars={100}>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.readMore.customText')}
                        </h4>
                        <ReadMore
                            maxChars={120}
                            readMoreText={t('componentsPage.readMore.showMore')}
                            readLessText={t('componentsPage.readMore.showLess')}
                        >
                            {longText}
                        </ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg bg-gray-50">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.readMore.inCard')}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                            {t('componentsPage.readMore.articleTitle')}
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
                    <h3 className="text-2xl font-semibold">
                        {t('componentsPage.truncate.title')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('componentsPage.truncate.description')}
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.truncate.lineBased')}
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('componentsPage.truncate.oneLine')}
                                </p>
                                <Truncate lines={1}>{longText}</Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('componentsPage.truncate.twoLines')}
                                </p>
                                <Truncate lines={2}>{longText}</Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.truncate.charBased')}
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('componentsPage.truncate.end')}
                                </p>
                                <Truncate maxChars={50} position="end">
                                    {longText}
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('componentsPage.truncate.middle')}
                                </p>
                                <Truncate maxChars={50} position="middle">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    {t('componentsPage.truncate.start')}
                                </p>
                                <Truncate maxChars={50} position="start">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            {t('componentsPage.truncate.inTable')}
                        </h4>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="px-4 py-2 text-left border">
                                            {t('componentsPage.truncate.name')}
                                        </th>
                                        <th className="px-4 py-2 text-left border w-64">
                                            {t(
                                                'componentsPage.truncate.description'
                                            )}
                                        </th>
                                        <th className="px-4 py-2 text-left border w-48">
                                            {t('componentsPage.truncate.path')}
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
