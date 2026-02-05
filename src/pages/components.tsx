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
    return (
        <div className="space-y-12">
            <div>
                <h2 className="text-3xl font-bold mb-2">
                    Phase 6: Content Components
                </h2>
                <p className="text-muted-foreground mb-8">
                    Showcase of InfoBox, ReadMore, and Truncate components
                </p>
            </div>

            {/* InfoBox Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">InfoBox</h3>
                    <p className="text-sm text-muted-foreground">
                        Display contextual information with different variants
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
                            title={
                                variant.charAt(0).toUpperCase() +
                                variant.slice(1)
                            }
                        >
                            This is a {variant} message variant demonstrating
                            the InfoBox component.
                        </InfoBox>
                    ))}

                    <InfoBox
                        variant="warning"
                        icon={<AlertTriangleIcon />}
                        title="With Action Button"
                        action={
                            <Button size="sm" variant="outlined">
                                Action
                            </Button>
                        }
                    >
                        InfoBox can include action buttons for user
                        interactions.
                    </InfoBox>
                </div>
            </section>

            {/* ReadMore Section */}
            <section className="space-y-4">
                <div className="border-b pb-2">
                    <h3 className="text-2xl font-semibold">ReadMore</h3>
                    <p className="text-sm text-muted-foreground">
                        Expandable text content with "Read more" functionality
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Default (150 chars)</h4>
                        <ReadMore>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            Custom limit (100 chars)
                        </h4>
                        <ReadMore maxChars={100}>{longText}</ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            Custom button text
                        </h4>
                        <ReadMore
                            maxChars={120}
                            readMoreText="Show more"
                            readLessText="Show less"
                        >
                            {longText}
                        </ReadMore>
                    </div>

                    <div className="p-4 border rounded-lg bg-gray-50">
                        <h4 className="font-semibold mb-2">In a card</h4>
                        <p className="text-sm text-gray-600 mb-2">
                            Article Title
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
                    <h3 className="text-2xl font-semibold">Truncate</h3>
                    <p className="text-sm text-muted-foreground">
                        Truncate text by lines or characters with ellipsis
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            Line-based truncation
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    1 line:
                                </p>
                                <Truncate lines={1}>{longText}</Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    2 lines:
                                </p>
                                <Truncate lines={2}>{longText}</Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">
                            Character-based truncation positions
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    End (default):
                                </p>
                                <Truncate maxChars={50} position="end">
                                    {longText}
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    Middle:
                                </p>
                                <Truncate maxChars={50} position="middle">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">
                                    Start:
                                </p>
                                <Truncate maxChars={50} position="start">
                                    /user/documents/projects/insurance/core-react-proj/src/components/info-box/info-box.tsx
                                </Truncate>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">In a table</h4>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="px-4 py-2 text-left border">
                                            Name
                                        </th>
                                        <th className="px-4 py-2 text-left border w-64">
                                            Description
                                        </th>
                                        <th className="px-4 py-2 text-left border w-48">
                                            Path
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
