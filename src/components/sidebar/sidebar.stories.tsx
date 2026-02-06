import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Sidebar } from './sidebar'

// Sample icons
function HomeIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
    )
}

function UsersIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    )
}

function FolderIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
    )
}

function ChartIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
    )
}

function SettingsIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    )
}

function HelpIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    )
}

function LogoutIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    )
}

const sampleSections = [
    {
        id: 'main',
        items: [
            { id: 'home', label: 'Home', icon: <HomeIcon /> },
            { id: 'analytics', label: 'Analytics', icon: <ChartIcon /> },
            { id: 'projects', label: 'Projects', icon: <FolderIcon /> },
            { id: 'team', label: 'Team', icon: <UsersIcon /> },
        ],
    },
    {
        id: 'settings',
        title: 'Settings',
        items: [
            { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
            { id: 'help', label: 'Help & Support', icon: <HelpIcon /> },
        ],
    },
]

const meta = {
    title: 'Components/Sidebar',
    component: Sidebar,
    tags: ['autodocs'],
    argTypes: {
        width: { control: 'select', options: ['sm', 'md', 'lg'] },
        collapsible: { control: 'boolean' },
        defaultCollapsed: { control: 'boolean' },
        hidden: { control: 'boolean' },
    },
    decorators: [
        (Story) => (
            <div className="h-[500px] border border-border rounded-lg overflow-hidden">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        sections: sampleSections,
        activeId: 'home',
    },
}

export const WithHeader: Story = {
    args: {
        sections: sampleSections,
        activeId: 'analytics',
        header: (
            <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-background font-bold">
                    A
                </div>
                <span className="font-semibold text-foreground">Acme Inc</span>
            </div>
        ),
    },
}

export const WithFooter: Story = {
    args: {
        sections: sampleSections,
        activeId: 'projects',
        footer: (
            <button
                type="button"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
            >
                <LogoutIcon />
                <span>Logout</span>
            </button>
        ),
    },
}

export const Collapsed: Story = {
    args: {
        sections: sampleSections,
        activeId: 'home',
        defaultCollapsed: true,
    },
}

export const NonCollapsible: Story = {
    args: {
        sections: sampleSections,
        activeId: 'team',
        collapsible: false,
    },
}

export const SmallWidth: Story = {
    args: {
        sections: sampleSections,
        activeId: 'home',
        width: 'sm',
    },
}

export const LargeWidth: Story = {
    args: {
        sections: sampleSections,
        activeId: 'home',
        width: 'lg',
    },
}

export const WithBadges: Story = {
    args: {
        sections: [
            {
                id: 'main',
                items: [
                    { id: 'home', label: 'Home', icon: <HomeIcon /> },
                    {
                        id: 'analytics',
                        label: 'Analytics',
                        icon: <ChartIcon />,
                        badge: (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                New
                            </span>
                        ),
                    },
                    {
                        id: 'projects',
                        label: 'Projects',
                        icon: <FolderIcon />,
                        badge: (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-error text-xs text-error-foreground">
                                3
                            </span>
                        ),
                    },
                    { id: 'team', label: 'Team', icon: <UsersIcon /> },
                ],
            },
        ],
        activeId: 'home',
    },
}

export const WithDisabledItems: Story = {
    args: {
        sections: [
            {
                id: 'main',
                items: [
                    { id: 'home', label: 'Home', icon: <HomeIcon /> },
                    {
                        id: 'analytics',
                        label: 'Analytics',
                        icon: <ChartIcon />,
                    },
                    {
                        id: 'projects',
                        label: 'Projects (Coming Soon)',
                        icon: <FolderIcon />,
                        disabled: true,
                    },
                    { id: 'team', label: 'Team', icon: <UsersIcon /> },
                ],
            },
        ],
        activeId: 'home',
    },
}

export const Hidden: Story = {
    args: {
        sections: sampleSections,
        activeId: 'home',
        hidden: true,
    },
}

export const HiddenToggle: Story = {
    args: {
        sections: sampleSections,
    },
    render: () => {
        const [activeId, setActiveId] = useState('home')
        const [hidden, setHidden] = useState(false)

        return (
            <div className="flex h-full">
                <Sidebar
                    sections={sampleSections}
                    activeId={activeId}
                    onSelect={setActiveId}
                    hidden={hidden}
                    collapsible={false}
                />
                <div className="flex-1 p-4">
                    <button
                        type="button"
                        onClick={() => setHidden(!hidden)}
                        className="mb-4 rounded bg-primary px-4 py-2 text-sm font-medium text-background hover:opacity-90"
                    >
                        {hidden ? 'Show Sidebar' : 'Hide Sidebar'}
                    </button>
                    <p className="text-sm text-muted-foreground">
                        Active: <code>{activeId}</code>
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Hidden: <code>{String(hidden)}</code>
                    </p>
                </div>
            </div>
        )
    },
}

export const Controlled: Story = {
    args: {
        sections: sampleSections,
    },
    render: () => {
        const [activeId, setActiveId] = useState('home')
        const [collapsed, setCollapsed] = useState(false)

        return (
            <div className="flex h-full">
                <Sidebar
                    sections={sampleSections}
                    activeId={activeId}
                    onSelect={setActiveId}
                    collapsed={collapsed}
                    onCollapsedChange={setCollapsed}
                    header={
                        !collapsed ? (
                            <span className="font-semibold">Navigation</span>
                        ) : null
                    }
                />
                <div className="flex-1 p-4">
                    <p className="text-sm text-muted-foreground">
                        Active: <code>{activeId}</code>
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Collapsed: <code>{String(collapsed)}</code>
                    </p>
                </div>
            </div>
        )
    },
}

export const FullExample: Story = {
    args: {
        sections: sampleSections,
    },
    render: () => {
        const [activeId, setActiveId] = useState('home')

        return (
            <div className="flex h-full">
                <Sidebar
                    sections={[
                        {
                            id: 'main',
                            items: [
                                {
                                    id: 'home',
                                    label: 'Dashboard',
                                    icon: <HomeIcon />,
                                },
                                {
                                    id: 'analytics',
                                    label: 'Analytics',
                                    icon: <ChartIcon />,
                                    badge: (
                                        <span className="rounded bg-success/10 px-1.5 py-0.5 text-xs text-success">
                                            +12%
                                        </span>
                                    ),
                                },
                                {
                                    id: 'projects',
                                    label: 'Projects',
                                    icon: <FolderIcon />,
                                },
                                {
                                    id: 'team',
                                    label: 'Team Members',
                                    icon: <UsersIcon />,
                                },
                            ],
                        },
                        {
                            id: 'other',
                            title: 'Other',
                            items: [
                                {
                                    id: 'settings',
                                    label: 'Settings',
                                    icon: <SettingsIcon />,
                                },
                                {
                                    id: 'help',
                                    label: 'Help Center',
                                    icon: <HelpIcon />,
                                },
                            ],
                        },
                    ]}
                    activeId={activeId}
                    onSelect={setActiveId}
                    header={
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-background font-bold text-sm">
                                NV
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-foreground">
                                    NVest
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Enterprise
                                </span>
                            </div>
                        </div>
                    }
                    footer={
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-muted-foreground/20 flex items-center justify-center text-xs font-medium">
                                JD
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-foreground">
                                    John Doe
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Admin
                                </span>
                            </div>
                        </div>
                    }
                />
                <main className="flex-1 p-6 bg-background">
                    <h1 className="text-2xl font-bold text-foreground">
                        {activeId.charAt(0).toUpperCase() + activeId.slice(1)}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Content for the {activeId} page would appear here.
                    </p>
                </main>
            </div>
        )
    },
}
