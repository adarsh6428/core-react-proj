import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { FormControl } from '../form-control'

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
        options: countries,
        placeholder: 'Select a country...',
    },
    render: (args) => (
        <FormControl label="Country">
            <Dropdown {...args} />
        </FormControl>
    ),
}

export const WithHelperText: Story = {
    args: {
        options: countries,
        placeholder: 'Select a country...',
    },
    render: (args) => (
        <FormControl
            label="Country"
            helperText="Choose the country you currently reside in."
        >
            <Dropdown {...args} />
        </FormControl>
    ),
}

export const WithError: Story = {
    args: {
        options: countries,
        placeholder: 'Select a country...',
    },
    render: (args) => (
        <FormControl
            label="Country"
            error="Please select a country to continue."
        >
            <Dropdown {...args} aria-invalid={true} />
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
        placeholder: 'Select a country...',
    },
    render: (args) => (
        <FormControl label="Country">
            <Dropdown {...args} />
        </FormControl>
    ),
}

export const Disabled: Story = {
    args: {
        options: countries,
        placeholder: 'Select a country...',
        disabled: true,
    },
    render: (args) => (
        <FormControl label="Country" disabled>
            <Dropdown {...args} />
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
            <Dropdown {...args} />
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
            <Dropdown {...args} />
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
            <Dropdown {...args} />
        </FormControl>
    ),
}

export const Small: Story = {
    args: {
        options: countries,
        placeholder: 'Select...',
        size: 'sm',
    },
    render: (args) => (
        <FormControl label="Country" size="sm">
            <Dropdown {...args} />
        </FormControl>
    ),
}

export const Large: Story = {
    args: {
        options: countries,
        placeholder: 'Select a country...',
        size: 'lg',
    },
    render: (args) => (
        <FormControl label="Country" size="lg">
            <Dropdown {...args} />
        </FormControl>
    ),
}

function ControlledDropdownStory() {
    const [value, setValue] = useState('us')
    return (
        <div className="w-64">
            <FormControl label="Country">
                <Dropdown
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
    render: ControlledDropdownStory,
}

export const ManyOptions: Story = {
    args: {
        options: Array.from({ length: 30 }, (_, i) => ({
            value: `tz-${i}`,
            label: `(UTC${i - 12 >= 0 ? '+' : ''}${i - 12}) Timezone ${i + 1}`,
        })),
        placeholder: 'Select timezone...',
    },
    render: (args) => (
        <FormControl label="Timezone">
            <Dropdown {...args} />
        </FormControl>
    ),
}
