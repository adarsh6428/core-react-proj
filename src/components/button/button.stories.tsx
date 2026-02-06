import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button, BUTTON_SIZES, BUTTON_VARIANTS } from './button'

// Simple inline SVG icons for stories (no icon library needed)
function PlusIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M12 5v14M5 12h14" />
        </svg>
    )
}

function ArrowRightIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
    )
}

function DownloadIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
    )
}

const meta = {
    title: 'Components/Button',
    component: Button,
    tags: ['autodocs'],
    args: {
        children: 'Button',
    },
    argTypes: {
        variant: { control: 'select', options: [...BUTTON_VARIANTS] },
        size: { control: 'select', options: [...BUTTON_SIZES] },
        fullWidth: { control: 'boolean' },
        disabled: { control: 'boolean' },
        loading: { control: 'boolean' },
        onClick: { table: { disable: true } },
        startIcon: { table: { disable: true } },
        endIcon: { table: { disable: true } },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Contained: Story = {
    args: { variant: 'contained' },
}

export const Outlined: Story = {
    args: { variant: 'outlined' },
}

export const Ghost: Story = {
    args: { variant: 'ghost' },
}

export const Link: Story = {
    args: { variant: 'link', children: 'Link button' },
}

export const Small: Story = {
    args: { size: 'sm', children: 'Small' },
}

export const Large: Story = {
    args: { size: 'lg', children: 'Large' },
}

export const FullWidth: Story = {
    args: { fullWidth: true, children: 'Full Width' },
}

export const Disabled: Story = {
    args: { disabled: true, children: 'Disabled' },
}

export const Loading: Story = {
    args: { loading: true, children: 'Saving...' },
}

export const LoadingOutlined: Story = {
    args: { loading: true, variant: 'outlined', children: 'Loading...' },
}

export const WithStartIcon: Story = {
    args: {
        startIcon: <PlusIcon />,
        children: 'Add item',
    },
}

export const WithEndIcon: Story = {
    args: {
        endIcon: <ArrowRightIcon />,
        children: 'Continue',
    },
}

export const WithBothIcons: Story = {
    args: {
        startIcon: <DownloadIcon />,
        endIcon: <ArrowRightIcon />,
        children: 'Download',
    },
}

export const IconSizes: Story = {
    render: () => (
        <div className="flex items-center gap-4">
            <Button size="sm" startIcon={<PlusIcon />}>
                Small
            </Button>
            <Button size="md" startIcon={<PlusIcon />}>
                Medium
            </Button>
            <Button size="lg" startIcon={<PlusIcon />}>
                Large
            </Button>
        </div>
    ),
}

export const LoadingSizes: Story = {
    render: () => (
        <div className="flex items-center gap-4">
            <Button size="sm" loading>
                Small
            </Button>
            <Button size="md" loading>
                Medium
            </Button>
            <Button size="lg" loading>
                Large
            </Button>
        </div>
    ),
}

export const CombinedProps: Story = {
    args: {
        variant: 'outlined',
        size: 'lg',
        fullWidth: true,
        children: 'Submit',
    },
}

export const AllVariants: Story = {
    render: (args) => (
        <div className="flex flex-wrap items-center gap-4">
            {BUTTON_VARIANTS.map((variant) => (
                <Button key={variant} {...args} variant={variant}>
                    {variant}
                </Button>
            ))}
        </div>
    ),
}

export const AllSizes: Story = {
    render: (args) => (
        <div className="flex items-center gap-4">
            {BUTTON_SIZES.map((size) => (
                <Button key={size} {...args} size={size}>
                    {size}
                </Button>
            ))}
        </div>
    ),
}
