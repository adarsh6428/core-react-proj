import type { Meta, StoryObj } from '@storybook/react-vite'

import { Skeleton } from './skeleton'

const meta = {
    title: 'Components/Skeleton',
    component: Skeleton,
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: ['text', 'rectangular', 'circular', 'rounded'],
        },
        animation: {
            control: 'select',
            options: ['pulse', 'wave', 'none'],
        },
        width: { control: 'text' },
        height: { control: 'text' },
        lines: { control: 'number' },
    },
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {},
}

export const Variants: Story = {
    render: () => (
        <div className="space-y-6">
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Text
                </p>
                <Skeleton variant="text" />
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Rectangular
                </p>
                <Skeleton variant="rectangular" />
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Circular
                </p>
                <Skeleton variant="circular" />
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Rounded
                </p>
                <Skeleton variant="rounded" />
            </div>
        </div>
    ),
}

export const TextLines: Story = {
    args: {
        variant: 'text',
        lines: 4,
    },
}

export const CustomDimensions: Story = {
    render: () => (
        <div className="space-y-4">
            <Skeleton variant="text" width="60%" height={20} />
            <Skeleton variant="rectangular" width={300} height={180} />
            <Skeleton variant="circular" width={64} height={64} />
            <Skeleton variant="rounded" width={200} height={100} />
        </div>
    ),
}

export const Animations: Story = {
    render: () => (
        <div className="space-y-6">
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Pulse (default)
                </p>
                <Skeleton animation="pulse" width="80%" />
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    Wave
                </p>
                <Skeleton animation="wave" width="80%" />
            </div>
            <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">
                    None
                </p>
                <Skeleton animation="none" width="80%" />
            </div>
        </div>
    ),
}

export const CardPlaceholder: Story = {
    render: () => (
        <div className="w-80 rounded-lg border border-border p-4 space-y-4">
            <Skeleton variant="rounded" height={160} />
            <Skeleton variant="text" width="70%" height={20} />
            <Skeleton variant="text" lines={3} />
            <div className="flex items-center gap-3">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-2">
                    <Skeleton variant="text" width="50%" />
                    <Skeleton variant="text" width="30%" />
                </div>
            </div>
        </div>
    ),
}

export const ListPlaceholder: Story = {
    render: () => (
        <div className="w-96 space-y-4">
            {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex items-center gap-3">
                    <Skeleton variant="circular" width={48} height={48} />
                    <div className="flex-1 space-y-2">
                        <Skeleton variant="text" width="60%" height={16} />
                        <Skeleton variant="text" width="40%" height={12} />
                    </div>
                </div>
            ))}
        </div>
    ),
}

export const FormPlaceholder: Story = {
    render: () => (
        <div className="w-80 space-y-5">
            <div className="space-y-1.5">
                <Skeleton variant="text" width={60} height={14} />
                <Skeleton variant="rounded" height={40} />
            </div>
            <div className="space-y-1.5">
                <Skeleton variant="text" width={80} height={14} />
                <Skeleton variant="rounded" height={40} />
            </div>
            <div className="space-y-1.5">
                <Skeleton variant="text" width={100} height={14} />
                <Skeleton variant="rounded" height={96} />
            </div>
            <Skeleton variant="rounded" width={120} height={40} />
        </div>
    ),
}
