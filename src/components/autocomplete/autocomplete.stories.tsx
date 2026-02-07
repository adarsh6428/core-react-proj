import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import type { DropdownOption } from '../dropdown'
import { FormControl } from '../form-control'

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
        options: countries,
        placeholder: 'Type to search...',
    },
    render: (args) => (
        <FormControl label="Country">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const WithHelperText: Story = {
    args: {
        options: countries,
        placeholder: 'Type to search...',
    },
    render: (args) => (
        <FormControl
            label="Country"
            helperText="Start typing to filter the list."
        >
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const WithError: Story = {
    args: {
        options: countries,
        placeholder: 'Type to search...',
    },
    render: (args) => (
        <FormControl label="Country" error="Please select a valid country.">
            <Autocomplete {...args} aria-invalid={true} />
        </FormControl>
    ),
}

export const WithDisabledOptions: Story = {
    args: {
        options: [
            { value: 'us', label: 'United States' },
            { value: 'uk', label: 'United Kingdom', disabled: true },
            { value: 'ca', label: 'Canada' },
            { value: 'au', label: 'Australia', disabled: true },
            { value: 'in', label: 'India' },
        ],
        placeholder: 'Type to search...',
    },
    render: (args) => (
        <FormControl label="Country">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Disabled: Story = {
    args: {
        options: countries,
        placeholder: 'Type to search...',
        disabled: true,
    },
    render: (args) => (
        <FormControl label="Country" disabled>
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Outlined: Story = {
    args: {
        options: countries,
        placeholder: 'Outlined variant',
        variant: 'outlined',
    },
    render: (args) => (
        <FormControl label="Country">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Filled: Story = {
    args: {
        options: countries,
        placeholder: 'Filled variant',
        variant: 'filled',
    },
    render: (args) => (
        <FormControl label="Country">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Contained: Story = {
    args: {
        options: countries,
        placeholder: 'Contained variant',
        variant: 'contained',
    },
    render: (args) => (
        <FormControl label="Country">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Small: Story = {
    args: {
        options: countries,
        placeholder: 'Search...',
        size: 'sm',
    },
    render: (args) => (
        <FormControl label="Country" size="sm">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

export const Large: Story = {
    args: {
        options: countries,
        placeholder: 'Type to search...',
        size: 'lg',
    },
    render: (args) => (
        <FormControl label="Country" size="lg">
            <Autocomplete {...args} />
        </FormControl>
    ),
}

function ControlledAutocompleteStory() {
    const [value, setValue] = useState('us')
    return (
        <div className="w-64">
            <FormControl label="Country">
                <Autocomplete
                    options={countries}
                    value={value}
                    onChange={setValue}
                />
            </FormControl>
            <p className="mt-4 text-sm text-muted-foreground">
                Selected: <strong>{value || '\u2014'}</strong>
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

// Matches on both label and value-code -- typing "us" finds "United States"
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
        <FormControl
            label="Country"
            helperText='Try typing a country code like "us" or "jp".'
        >
            <Autocomplete
                options={countries}
                placeholder="Search by name or code..."
                filterFn={valueOrLabelFilter}
            />
        </FormControl>
    ),
}

export const ManyOptions: Story = {
    args: {
        options: Array.from({ length: 30 }, (_, i) => ({
            value: `tz-${i}`,
            label: `(UTC${i - 12 >= 0 ? '+' : ''}${i - 12}) Timezone ${i + 1}`,
        })),
        placeholder: 'Type to search...',
    },
    render: (args) => (
        <FormControl label="Timezone">
            <Autocomplete {...args} />
        </FormControl>
    ),
}
