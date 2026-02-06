import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Radio, RADIO_SIZES, RADIO_ORIENTATIONS, RADIO_VARIANTS } from './radio'

const defaultOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
]

const paymentOptions = [
    { value: 'card', label: 'Credit Card' },
    { value: 'bank', label: 'Bank Transfer' },
    {
        value: 'wallet',
        label: 'Digital Wallet',
        description: 'Pay with UPI or wallet',
    },
]

const planOptions = [
    {
        value: 'basic',
        label: 'Basic',
        description: 'For individuals getting started',
    },
    {
        value: 'pro',
        label: 'Professional',
        description: 'For small teams and businesses',
    },
    {
        value: 'enterprise',
        label: 'Enterprise',
        description: 'For large organizations with custom needs',
    },
]

const meta = {
    title: 'Components/Radio',
    component: Radio,
    tags: ['autodocs'],
    args: {
        options: defaultOptions,
    },
    argTypes: {
        size: { control: 'select', options: [...RADIO_SIZES] },
        orientation: { control: 'select', options: [...RADIO_ORIENTATIONS] },
        variant: { control: 'radio', options: [...RADIO_VARIANTS] },
        disabled: { control: 'boolean' },
        required: { control: 'boolean' },
        label: { control: 'text' },
        error: { control: 'text' },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
    },
}

export const WithDefaultValue: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        defaultValue: 'option2',
    },
}

export const WithDescriptions: Story = {
    args: {
        label: 'Payment method',
        options: paymentOptions,
    },
}

export const Horizontal: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        orientation: 'horizontal',
    },
}

export const WithError: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        error: 'Please select an option to continue.',
    },
}

export const Required: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        required: true,
    },
}

export const Disabled: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        disabled: true,
        defaultValue: 'option1',
    },
}

export const DefaultVariant: Story = {
    args: {
        label: 'Select an option',
        options: defaultOptions,
        variant: 'default',
    },
}

export const CardVariant: Story = {
    args: {
        label: 'Choose your plan',
        options: planOptions,
        variant: 'card',
        size: 'md',
    },
}

export const CardVariantHorizontal: Story = {
    args: {
        label: 'Payment method',
        options: paymentOptions,
        variant: 'card',
        orientation: 'horizontal',
    },
}

export const WithDisabledOption: Story = {
    args: {
        label: 'Select an option',
        options: [
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2 (Disabled)', disabled: true },
            { value: 'option3', label: 'Option 3' },
        ],
    },
}

export const Small: Story = {
    args: {
        label: 'Small radio group',
        options: defaultOptions,
        size: 'sm',
    },
}

export const Large: Story = {
    args: {
        label: 'Large radio group',
        options: defaultOptions,
        size: 'lg',
    },
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-8">
            {RADIO_SIZES.map((size) => (
                <Radio
                    key={size}
                    size={size}
                    label={`Size: ${size}`}
                    options={defaultOptions}
                    defaultValue="option1"
                />
            ))}
        </div>
    ),
}

export const ControlledExample: Story = {
    render: function ControlledRadio() {
        const [value, setValue] = useState('card')

        return (
            <div className="flex flex-col gap-4">
                <Radio
                    label="Payment method"
                    options={paymentOptions}
                    value={value}
                    onChange={setValue}
                />
                <p className="text-sm text-muted-foreground">
                    Selected: {value}
                </p>
            </div>
        )
    },
}

export const PlanSelection: Story = {
    render: function PlanSelection() {
        const [plan, setPlan] = useState('pro')

        return (
            <div className="flex flex-col gap-4 max-w-md">
                <Radio
                    label="Select a plan"
                    options={planOptions}
                    value={plan}
                    onChange={setPlan}
                    size="lg"
                />
                <div className="p-4 rounded-md bg-surface-elevated">
                    <p className="text-sm font-medium">Selected plan:</p>
                    <p className="text-lg font-bold capitalize">{plan}</p>
                </div>
            </div>
        )
    },
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-6 max-w-md">
            <Radio
                label="How did you hear about us?"
                options={[
                    { value: 'search', label: 'Search engine' },
                    { value: 'social', label: 'Social media' },
                    { value: 'friend', label: 'Friend or colleague' },
                    { value: 'other', label: 'Other' },
                ]}
                required
            />

            <Radio
                label="Preferred contact method"
                options={[
                    {
                        value: 'email',
                        label: 'Email',
                        description: 'We will send updates to your email',
                    },
                    {
                        value: 'phone',
                        label: 'Phone',
                        description: 'We will call you during business hours',
                    },
                    {
                        value: 'sms',
                        label: 'SMS',
                        description: 'Receive text message notifications',
                    },
                ]}
                orientation="vertical"
            />

            <Radio
                label="Newsletter frequency"
                options={[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                ]}
                orientation="horizontal"
                defaultValue="weekly"
            />
        </form>
    ),
}

export const WithoutLabel: Story = {
    args: {
        options: defaultOptions,
        defaultValue: 'option1',
    },
}
