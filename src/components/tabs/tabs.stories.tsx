import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { Tabs } from './tabs'

const sampleItems = [
    {
        value: 'overview',
        label: 'Overview',
        content: (
            <div className="space-y-2">
                <h3 className="font-medium">Overview</h3>
                <p className="text-muted-foreground">
                    This is the overview panel. It provides a high-level summary
                    of the content.
                </p>
            </div>
        ),
    },
    {
        value: 'features',
        label: 'Features',
        content: (
            <div className="space-y-2">
                <h3 className="font-medium">Features</h3>
                <ul className="list-disc pl-4 text-muted-foreground">
                    <li>Full keyboard navigation</li>
                    <li>ARIA compliant</li>
                    <li>Controlled and uncontrolled modes</li>
                    <li>Horizontal and vertical orientations</li>
                </ul>
            </div>
        ),
    },
    {
        value: 'settings',
        label: 'Settings',
        content: (
            <div className="space-y-2">
                <h3 className="font-medium">Settings</h3>
                <p className="text-muted-foreground">
                    Configure your preferences and customize the behavior of the
                    application.
                </p>
            </div>
        ),
    },
]

const meta = {
    title: 'Components/Tabs',
    component: Tabs,
    tags: ['autodocs'],
    argTypes: {
        activationMode: {
            control: 'select',
            options: ['automatic', 'manual'],
        },
        orientation: { control: 'select', options: ['horizontal', 'vertical'] },
        keepMounted: { control: 'boolean' },
    },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        items: sampleItems,
        defaultValue: 'overview',
    },
}

export const Vertical: Story = {
    args: {
        items: sampleItems,
        defaultValue: 'overview',
        orientation: 'vertical',
    },
    decorators: [
        (Story) => (
            <div className="h-64">
                <Story />
            </div>
        ),
    ],
}

export const ManualActivation: Story = {
    args: {
        items: sampleItems,
        defaultValue: 'overview',
        activationMode: 'manual',
    },
    parameters: {
        docs: {
            description: {
                story: 'With manual activation, focus does not automatically activate tabs. Press Enter or Space to activate.',
            },
        },
    },
}

export const WithDisabledTab: Story = {
    args: {
        items: [
            ...sampleItems,
            {
                value: 'disabled',
                label: 'Disabled',
                content: <p>This should not be visible.</p>,
                disabled: true,
            },
        ],
        defaultValue: 'overview',
    },
}

export const Controlled: Story = {
    args: {
        items: sampleItems,
    },
    render: () => {
        const [value, setValue] = useState('features')
        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Current tab: <code>{value}</code>
                </p>
                <Tabs items={sampleItems} value={value} onChange={setValue} />
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setValue('overview')}
                        className="rounded border border-border px-3 py-1 text-sm hover:bg-foreground/5"
                    >
                        Go to Overview
                    </button>
                    <button
                        type="button"
                        onClick={() => setValue('settings')}
                        className="rounded border border-border px-3 py-1 text-sm hover:bg-foreground/5"
                    >
                        Go to Settings
                    </button>
                </div>
            </div>
        )
    },
}

export const KeepMounted: Story = {
    args: {
        items: sampleItems,
        defaultValue: 'overview',
        keepMounted: true,
    },
    parameters: {
        docs: {
            description: {
                story: 'With keepMounted, inactive panels remain in the DOM but are hidden. Useful when you want to preserve state in panel components.',
            },
        },
    },
}

export const ManyTabs: Story = {
    args: {
        items: [
            {
                value: 'tab-1',
                label: 'Dashboard',
                content: <p>Dashboard content</p>,
            },
            {
                value: 'tab-2',
                label: 'Analytics',
                content: <p>Analytics content</p>,
            },
            {
                value: 'tab-3',
                label: 'Reports',
                content: <p>Reports content</p>,
            },
            {
                value: 'tab-4',
                label: 'Users',
                content: <p>Users content</p>,
            },
            {
                value: 'tab-5',
                label: 'Settings',
                content: <p>Settings content</p>,
            },
            {
                value: 'tab-6',
                label: 'Help',
                content: <p>Help content</p>,
            },
        ],
        defaultValue: 'tab-1',
    },
}

export const RichLabels: Story = {
    args: {
        items: [
            {
                value: 'inbox',
                label: (
                    <span className="flex items-center gap-2">
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M22 12h-6l-2 3H10L8 12H2" />
                            <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                        </svg>
                        Inbox
                    </span>
                ),
                content: <p>Your inbox messages appear here.</p>,
            },
            {
                value: 'sent',
                label: (
                    <span className="flex items-center gap-2">
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="m22 2-7 20-4-9-9-4Z" />
                            <path d="M22 2 11 13" />
                        </svg>
                        Sent
                    </span>
                ),
                content: <p>Messages you have sent appear here.</p>,
            },
            {
                value: 'drafts',
                label: (
                    <span className="flex items-center gap-2">
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                        </svg>
                        Drafts
                    </span>
                ),
                content: <p>Your draft messages appear here.</p>,
            },
        ],
        defaultValue: 'inbox',
    },
}
