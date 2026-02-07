import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import type { DropdownOption } from '../dropdown'

import { Autocomplete } from './autocomplete'

const meta = {
    title: 'Components/Autocomplete',
    component: Autocomplete,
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
} satisfies Meta<typeof Autocomplete>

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
        placeholder: 'Type to search...',
    },
}

export const WithHelperText: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Type to search...',
        helperText: 'Start typing to filter the list.',
    },
}

export const WithError: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Type to search...',
        error: 'Please select a valid country.',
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
        placeholder: 'Type to search...',
    },
}

export const Disabled: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Type to search...',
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
        placeholder: 'Search...',
        size: 'sm',
    },
}

export const Large: Story = {
    args: {
        label: 'Country',
        options: countries,
        placeholder: 'Type to search...',
        size: 'lg',
    },
}

function ControlledAutocompleteStory() {
    const [value, setValue] = useState('us')
    return (
        <div className="w-64">
            <Autocomplete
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
    render: ControlledAutocompleteStory,
}

// Matches on both label and value-code — typing "us" finds "United States"
function valueOrLabelFilter(option: DropdownOption, search: string): boolean {
    const lower = search.toLowerCase()
    return (
        option.label.toLowerCase().includes(lower) ||
        option.value.toLowerCase().includes(lower)
    )
}

export const CustomFilter: Story = {
    args: {
        options: countries,
    },
    render: () => (
        <Autocomplete
            label="Country"
            options={countries}
            placeholder="Search by name or code..."
            helperText='Try typing a country code like "us" or "jp".'
            filterFn={valueOrLabelFilter}
        />
    ),
}

export const ManyOptions: Story = {
    args: {
        label: 'Timezone',
        options: Array.from({ length: 30 }, (_, i) => ({
            value: `tz-${i}`,
            label: `(UTC${i - 12 >= 0 ? '+' : ''}${i - 12}) Timezone ${i + 1}`,
        })),
        placeholder: 'Type to search...',
    },
}
