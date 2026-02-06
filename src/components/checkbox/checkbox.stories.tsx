import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Checkbox, CHECKBOX_SIZES } from './checkbox'

const meta = {
    title: 'Components/Checkbox',
    component: Checkbox,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: [...CHECKBOX_SIZES] },
        disabled: { control: 'boolean' },
        indeterminate: { control: 'boolean' },
        label: { control: 'text' },
        description: { control: 'text' },
        error: { control: 'text' },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        label: 'Accept terms and conditions',
    },
}

export const Checked: Story = {
    args: {
        label: 'Remember me',
        defaultChecked: true,
    },
}

export const WithDescription: Story = {
    args: {
        label: 'Marketing emails',
        description: 'Receive emails about new products, features, and more.',
    },
}

export const Indeterminate: Story = {
    args: {
        label: 'Select all',
        indeterminate: true,
    },
}

export const WithError: Story = {
    args: {
        label: 'I agree to the terms',
        error: 'You must accept the terms to continue.',
    },
}

export const Disabled: Story = {
    args: {
        label: 'Disabled checkbox',
        disabled: true,
    },
}

export const DisabledChecked: Story = {
    args: {
        label: 'Disabled checked',
        disabled: true,
        defaultChecked: true,
    },
}

export const Small: Story = {
    args: {
        label: 'Small checkbox',
        size: 'sm',
    },
}

export const Large: Story = {
    args: {
        label: 'Large checkbox',
        size: 'lg',
    },
}

export const WithoutLabel: Story = {
    args: {},
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-4">
            {CHECKBOX_SIZES.map((size) => (
                <Checkbox
                    key={size}
                    size={size}
                    label={`Size: ${size}`}
                    defaultChecked
                />
            ))}
        </div>
    ),
}

export const AllStates: Story = {
    render: () => (
        <div className="flex flex-col gap-4">
            <Checkbox label="Unchecked" />
            <Checkbox label="Checked" defaultChecked />
            <Checkbox label="Indeterminate" indeterminate />
            <Checkbox label="Disabled" disabled />
            <Checkbox label="Disabled Checked" disabled defaultChecked />
            <Checkbox label="With Error" error="This is required" />
        </div>
    ),
}

export const ControlledExample: Story = {
    render: function ControlledCheckbox() {
        const [checked, setChecked] = useState(false)

        return (
            <div className="flex flex-col gap-4">
                <Checkbox
                    label="Controlled checkbox"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                />
                <p className="text-sm text-muted-foreground">
                    Checked: {checked ? 'Yes' : 'No'}
                </p>
            </div>
        )
    },
}

export const IndeterminateExample: Story = {
    render: function IndeterminateCheckbox() {
        const [checkedItems, setCheckedItems] = useState([false, false, false])

        const allChecked = checkedItems.every(Boolean)
        const someChecked = checkedItems.some(Boolean) && !allChecked

        const handleParentChange = () => {
            setCheckedItems(
                allChecked ? [false, false, false] : [true, true, true]
            )
        }

        const handleChildChange =
            (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
                const newItems = [...checkedItems]
                newItems[index] = e.target.checked
                setCheckedItems(newItems)
            }

        return (
            <div className="flex flex-col gap-2">
                <Checkbox
                    label="Select all items"
                    checked={allChecked}
                    indeterminate={someChecked}
                    onChange={handleParentChange}
                />
                <div className="ml-6 flex flex-col gap-2">
                    <Checkbox
                        label="Item 1"
                        checked={checkedItems[0]}
                        onChange={handleChildChange(0)}
                    />
                    <Checkbox
                        label="Item 2"
                        checked={checkedItems[1]}
                        onChange={handleChildChange(1)}
                    />
                    <Checkbox
                        label="Item 3"
                        checked={checkedItems[2]}
                        onChange={handleChildChange(2)}
                    />
                </div>
            </div>
        )
    },
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-4 max-w-md">
            <Checkbox
                label="I agree to the Terms of Service"
                description="By checking this, you agree to our terms."
            />
            <Checkbox
                label="Subscribe to newsletter"
                description="Get updates about new features and promotions."
                defaultChecked
            />
            <Checkbox
                label="Enable two-factor authentication"
                description="Add an extra layer of security to your account."
            />
        </form>
    ),
}
