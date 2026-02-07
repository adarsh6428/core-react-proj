import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Dropdown } from './dropdown'

const meta = {
    title: 'Components/Dropdown',
    component: Dropdown,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        variant: {
            control: 'radio',
            options: ['outlined', 'filled', 'contained'],
        },
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-75 items-start justify-center pt-8">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Dropdown>

export default meta
type Story = StoryObj<typeof meta>

const countries = [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia' },
    { value: 'in', label: 'India' },
    { value: 'de', label: 'Germany' },
    { value: 'fr', label: 'France' },
    { value: 'jp', label: 'Japan' },
]

export const Default: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select a country...',
    },
}

export const WithHelperText: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select a country...',
        helperText: 'Choose the country you currently reside in.',
    },
}

export const WithError: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select a country...',
        error: 'Please select a country to continue.',
    },
}

export const WithDisabledOptions: Story = {
    args: {
        label: 'Country',
        options: [
            { value: 'us', label: 'United States' },
            { value: 'uk', label: 'United Kingdom', disabled: true },
            { value: 'ca', label: 'Canada' },
            { value: 'au', label: 'Australia', disabled: true },
            { value: 'in', label: 'India' },
        ],
        placeholder: 'Select a country...',
    },
}

export const Disabled: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select a country...',
        disabled: true,
    },
}

export const Outlined: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Outlined variant',
        variant: 'outlined',
    },
}

export const Filled: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Filled variant',
        variant: 'filled',
    },
}

export const Contained: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Contained variant',
        variant: 'contained',
    },
}

export const Small: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select...',
        size: 'sm',
    },
}

export const Large: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Select a country...',
        size: 'lg',
    },
}

function ControlledDropdownStory() {
    const [value, setValue] = useState('us')
    return (
        <div className="w-64">
            <Dropdown
                label="Country"
                options={countries}
                value={value}
                onChange={setValue}
            />
            <p className="mt-4 text-sm text-muted-foreground">
                Selected: <strong>{value || '—'}</strong>
            </p>
        </div>
    )
}

export const Controlled: Story = {
    args: {
        options: countries,
    },
    render: ControlledDropdownStory,
}

export const ManyOptions: Story = {
    args: {
        label: 'Timezone',
        options: Array.from({ length: 30 }, (_, i) => ({
            value: `tz-${i}`,
            label: `(UTC${i - 12 >= 0 ? '+' : ''}${i - 12}) Timezone ${i + 1}`,
        })),
        placeholder: 'Select timezone...',
    },
}
