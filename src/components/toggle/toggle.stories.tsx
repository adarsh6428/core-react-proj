import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Toggle } from './toggle'

const meta = {
    title: 'Components/Toggle',
    component: Toggle,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        checked: { control: 'boolean' },
        disabled: { control: 'boolean' },
        label: { control: 'text' },
        description: { control: 'text' },
        error: { control: 'text' },
    },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {},
}

export const WithLabel: Story = {
    args: {
        label: 'Enable notifications',
    },
}

export const WithDescription: Story = {
    args: {
        label: 'Marketing emails',
        description: 'Receive emails about new products, features, and more.',
    },
}

export const Checked: Story = {
    args: {
        label: 'Dark mode',
        defaultChecked: true,
    },
}

export const Disabled: Story = {
    args: {
        label: 'Disabled toggle',
        disabled: true,
    },
}

export const DisabledChecked: Story = {
    args: {
        label: 'Disabled checked',
        defaultChecked: true,
        disabled: true,
    },
}

export const WithError: Story = {
    args: {
        label: 'Accept terms',
        error: 'You must accept the terms to continue',
    },
}

export const Small: Story = {
    args: {
        label: 'Small toggle',
        size: 'sm',
    },
}

export const Medium: Story = {
    args: {
        label: 'Medium toggle',
        size: 'md',
    },
}

export const Large: Story = {
    args: {
        label: 'Large toggle',
        size: 'lg',
    },
}

export const AllSizes: Story = {
    args: {},
    render: () => (
        <div className="flex flex-col gap-4">
            <Toggle size="sm" label="Small" />
            <Toggle size="md" label="Medium" />
            <Toggle size="lg" label="Large" />
        </div>
    ),
}

export const Controlled: Story = {
    args: {},
    render: () => {
        const [checked, setChecked] = useState(false)

        return (
            <div className="space-y-4">
                <Toggle
                    checked={checked}
                    onChange={setChecked}
                    label="Controlled toggle"
                    description="This toggle is controlled externally"
                />
                <p className="text-sm text-muted-foreground">
                    State: <code>{String(checked)}</code>
                </p>
                <button
                    type="button"
                    onClick={() => setChecked(!checked)}
                    className="rounded bg-primary px-3 py-1.5 text-sm text-background hover:opacity-90"
                >
                    Toggle externally
                </button>
            </div>
        )
    },
}

export const SettingsExample: Story = {
    args: {},
    render: () => {
        const [settings, setSettings] = useState({
            notifications: true,
            darkMode: false,
            autoSave: true,
            analytics: false,
        })

        const updateSetting =
            (key: keyof typeof settings) => (value: boolean) => {
                setSettings((prev) => ({ ...prev, [key]: value }))
            }

        return (
            <div className="w-80 rounded-lg border border-border p-4">
                <h3 className="mb-4 text-lg font-semibold">Settings</h3>
                <div className="space-y-4">
                    <Toggle
                        checked={settings.notifications}
                        onChange={updateSetting('notifications')}
                        label="Push notifications"
                        description="Receive push notifications on your device"
                    />
                    <Toggle
                        checked={settings.darkMode}
                        onChange={updateSetting('darkMode')}
                        label="Dark mode"
                        description="Use dark theme throughout the app"
                    />
                    <Toggle
                        checked={settings.autoSave}
                        onChange={updateSetting('autoSave')}
                        label="Auto-save"
                        description="Automatically save changes as you work"
                    />
                    <Toggle
                        checked={settings.analytics}
                        onChange={updateSetting('analytics')}
                        label="Usage analytics"
                        description="Help us improve by sharing anonymous usage data"
                    />
                </div>
            </div>
        )
    },
}
