import type { Meta, StoryObj } from '@storybook/react-vite'

import { Breadcrumb } from './breadcrumb'
import type { BreadcrumbItem } from './breadcrumb'

// ── Sample items ──────────────────────────────────────────────

const basicItems: BreadcrumbItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Electronics', href: '/products/electronics' },
    { label: 'Smartphones' },
]

function HomeIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
    )
}

function FolderIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
    )
}

// ── Meta ──────────────────────────────────────────────────────

const meta = {
    title: 'Components/Breadcrumb',
    component: Breadcrumb,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        maxItems: { control: 'number' },
        itemsBeforeCollapse: { control: 'number' },
        itemsAfterCollapse: { control: 'number' },
    },
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

// ── Stories ───────────────────────────────────────────────────

export const Default: Story = {
    args: {
        items: basicItems,
    },
}

export const SmallSize: Story = {
    args: {
        items: basicItems,
        size: 'sm',
    },
}

export const LargeSize: Story = {
    args: {
        items: basicItems,
        size: 'lg',
    },
}

export const CustomSeparator: Story = {
    args: {
        items: basicItems,
        separator: '/',
    },
    parameters: {
        docs: {
            description: {
                story: 'Use a custom separator like "/", "›", "-", or any ReactNode.',
            },
        },
    },
}

export const DashSeparator: Story = {
    args: {
        items: basicItems,
        separator: '–',
    },
}

export const ArrowSeparator: Story = {
    args: {
        items: basicItems,
        separator: '›',
    },
}

export const WithIcons: Story = {
    args: {
        items: [
            { label: 'Home', href: '/', icon: <HomeIcon /> },
            { label: 'Documents', href: '/docs', icon: <FolderIcon /> },
            { label: 'Projects', href: '/docs/projects', icon: <FolderIcon /> },
            { label: 'Q4 Report' },
        ],
    },
}

export const Collapsed: Story = {
    args: {
        items: [
            { label: 'Home', href: '/' },
            { label: 'Category', href: '/category' },
            { label: 'Subcategory', href: '/category/sub' },
            { label: 'Section', href: '/category/sub/section' },
            { label: 'Subsection', href: '/category/sub/section/subsection' },
            { label: 'Current Page' },
        ],
        maxItems: 3,
        itemsBeforeCollapse: 1,
        itemsAfterCollapse: 1,
    },
    parameters: {
        docs: {
            description: {
                story: 'When `maxItems` is set, breadcrumbs collapse in the middle. Click the ellipsis to expand.',
            },
        },
    },
}

export const CollapsedWithMore: Story = {
    args: {
        items: [
            { label: 'Home', href: '/' },
            { label: 'Level 1', href: '/1' },
            { label: 'Level 2', href: '/1/2' },
            { label: 'Level 3', href: '/1/2/3' },
            { label: 'Level 4', href: '/1/2/3/4' },
            { label: 'Level 5', href: '/1/2/3/4/5' },
            { label: 'Level 6', href: '/1/2/3/4/5/6' },
            { label: 'Current Page' },
        ],
        maxItems: 4,
        itemsBeforeCollapse: 2,
        itemsAfterCollapse: 1,
    },
    parameters: {
        docs: {
            description: {
                story: 'Shows 2 items before and 1 after the collapse button.',
            },
        },
    },
}

export const WithDisabledItem: Story = {
    args: {
        items: [
            { label: 'Home', href: '/' },
            { label: 'Archived', href: '/archived', disabled: true },
            { label: 'Report' },
        ],
    },
}

export const TwoItems: Story = {
    args: {
        items: [{ label: 'Home', href: '/' }, { label: 'Dashboard' }],
    },
}

export const SingleItem: Story = {
    args: {
        items: [{ label: 'Home' }],
    },
}

export const LongLabels: Story = {
    args: {
        items: [
            { label: 'Home', href: '/' },
            { label: 'Application Configuration', href: '/config' },
            { label: 'User Management & Permissions', href: '/config/users' },
            { label: 'Role Assignment Details' },
        ],
    },
}
