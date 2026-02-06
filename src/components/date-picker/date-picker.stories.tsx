import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { DatePicker } from './date-picker'

const meta: Meta<typeof DatePicker> = {
    title: 'Components/DatePicker',
    component: DatePicker,
    parameters: {
        layout: 'centered',
    },
    tags: ['autodocs'],
    argTypes: {
        mode: {
            control: 'select',
            options: ['single', 'range', 'age'],
            description: 'DatePicker mode',
        },
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg'],
            description: 'Size of the DatePicker',
        },
        disabled: {
            control: 'boolean',
            description: 'Disable the DatePicker',
        },
        fullWidth: {
            control: 'boolean',
            description: 'Make the DatePicker full width',
        },
        error: {
            control: 'text',
            description: 'Error message to display',
        },
        placeholder: {
            control: 'text',
            description: 'Placeholder text',
        },
        label: {
            control: 'text',
            description: 'Label text',
        },
        helperText: {
            control: 'text',
            description: 'Helper text below the input',
        },
    },
}

export default meta
type Story = StoryObj<typeof meta>

// Single date picker
export const Single: Story = {
    args: {
        mode: 'single',
        label: 'Select Date',
        placeholder: 'Choose a date',
        helperText: 'Select your preferred date',
    },
}

// Range date picker
export const Range: Story = {
    args: {
        mode: 'range',
        label: 'Select Date Range',
        placeholder: 'Choose date range',
        helperText: 'Select start and end dates',
    },
}

// Age picker (DOB)
export const Age: Story = {
    args: {
        mode: 'age',
        label: 'Date of Birth',
        placeholder: 'Select your birth date',
        helperText: 'Your age will be calculated automatically',
    },
}

// With predefined value
export const WithValue: Story = {
    args: {
        mode: 'single',
        label: 'Appointment Date',
        value: new Date(2024, 0, 15), // January 15, 2024
        helperText: 'Your appointment is scheduled',
    },
}

// With range value
export const WithRangeValue: Story = {
    args: {
        mode: 'range',
        label: 'Vacation Period',
        rangeValue: {
            start: new Date(2024, 5, 1), // June 1, 2024
            end: new Date(2024, 5, 15), // June 15, 2024
        },
        helperText: 'Your vacation dates',
    },
}

// With min/max dates
export const WithConstraints: Story = {
    args: {
        mode: 'single',
        label: 'Booking Date',
        placeholder: 'Select booking date',
        minDate: new Date(), // Today
        maxDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        helperText: 'Book within the next 30 days',
    },
}

// With disabled dates
export const WithDisabledDates: Story = {
    args: {
        mode: 'single',
        label: 'Delivery Date',
        placeholder: 'Select delivery date',
        disabledDates: (date) => {
            // Disable weekends
            return date.getDay() === 0 || date.getDay() === 6
        },
        helperText: 'Weekends are not available for delivery',
    },
}

// Error state
export const Error: Story = {
    args: {
        mode: 'single',
        label: 'Expiry Date',
        placeholder: 'Select expiry date',
        error: 'Date must be in the future',
        value: new Date(2020, 0, 1), // Past date to show error
    },
}

// Disabled state
export const Disabled: Story = {
    args: {
        mode: 'single',
        label: 'Fixed Date',
        value: new Date(),
        disabled: true,
        helperText: 'This date cannot be changed',
    },
}

// Different sizes
export const Small: Story = {
    args: {
        mode: 'single',
        label: 'Small DatePicker',
        size: 'sm',
        placeholder: 'Choose date',
    },
}

export const Large: Story = {
    args: {
        mode: 'single',
        label: 'Large DatePicker',
        size: 'lg',
        placeholder: 'Choose date',
    },
}

// Full width
export const FullWidth: Story = {
    args: {
        mode: 'single',
        label: 'Full Width DatePicker',
        fullWidth: true,
        placeholder: 'Choose date',
        helperText: 'This DatePicker takes full width of its container',
    },
    parameters: {
        layout: 'padded',
    },
}

// Interactive example with state
export const Interactive: Story = {
    render: (args) => {
        const [date, setDate] = useState<Date | null>(null)

        return (
            <div className="space-y-4">
                <DatePicker {...args} value={date} onChange={setDate} />
                {date && (
                    <div className="p-4 bg-surface-elevated rounded-md">
                        <p className="text-sm font-medium">Selected date:</p>
                        <p className="text-lg">{date.toLocaleDateString()}</p>
                        <p className="text-sm text-muted-foreground">
                            {date.toISOString()}
                        </p>
                    </div>
                )}
            </div>
        )
    },
    args: {
        mode: 'single',
        label: 'Interactive DatePicker',
        placeholder: 'Select a date to see it displayed below',
    },
}

// Range interactive example
export const InteractiveRange: Story = {
    render: (args) => {
        const [range, setRange] = useState<{
            start: Date
            end: Date
        } | null>(null)

        return (
            <div className="space-y-4">
                <DatePicker
                    {...args}
                    rangeValue={range}
                    onRangeChange={setRange}
                />
                {range && (
                    <div className="p-4 bg-surface-elevated rounded-md">
                        <p className="text-sm font-medium">Selected range:</p>
                        <p className="text-lg">
                            {range.start.toLocaleDateString()} -{' '}
                            {range.end.toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Duration:{' '}
                            {Math.ceil(
                                (range.end.getTime() - range.start.getTime()) /
                                    (1000 * 60 * 60 * 24)
                            )}{' '}
                            days
                        </p>
                    </div>
                )}
            </div>
        )
    },
    args: {
        mode: 'range',
        label: 'Interactive Range Picker',
        placeholder: 'Select date range',
    },
}
