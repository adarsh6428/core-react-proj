import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { FormControl } from '../form-control'

import { DatePicker, DATE_PICKER_VIEWS, DATE_PICKER_SIZES } from './date-picker'

const meta: Meta<typeof DatePicker> = {
    title: 'Components/DatePicker',
    component: DatePicker,
    parameters: {
        layout: 'centered',
    },
    tags: ['autodocs'],
    argTypes: {
        views: {
            control: 'check',
            options: DATE_PICKER_VIEWS,
            description: 'Available views for the date picker',
        },
        openTo: {
            control: 'select',
            options: DATE_PICKER_VIEWS,
            description: 'View to open initially',
        },
        size: {
            control: 'select',
            options: DATE_PICKER_SIZES,
            description: 'Size of the DatePicker',
        },
        disabled: {
            control: 'boolean',
            description: 'Disable the DatePicker',
        },
        readOnly: {
            control: 'boolean',
            description: 'Make the DatePicker read-only',
        },
        clearable: {
            control: 'boolean',
            description: 'Show clear button',
        },
        yearsOrder: {
            control: 'select',
            options: ['asc', 'desc'],
            description: 'Years display order',
        },
        orientation: {
            control: 'select',
            options: ['portrait', 'landscape'],
            description: 'Calendar orientation',
        },
        placeholder: {
            control: 'text',
            description: 'Placeholder text',
        },
    },
}

export default meta
type Story = StoryObj<typeof meta>

// Basic usage
export const Basic: Story = {
    args: {
        placeholder: 'MM/DD/YYYY',
    },
    render: (args) => (
        <FormControl
            label="Basic date picker"
            helperText="Select your preferred date"
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Controlled picker
export const Controlled: Story = {
    render: (args) => {
        const [value, setValue] = useState<Date | null>(new Date(2024, 0, 15))

        return (
            <div className="space-y-4">
                <FormControl label="Controlled picker">
                    <DatePicker {...args} value={value} onChange={setValue} />
                </FormControl>
                <div className="p-4 bg-surface-elevated rounded-md">
                    <p className="text-sm font-medium">Selected date:</p>
                    <p className="text-lg">
                        {value?.toLocaleDateString() || 'None'}
                    </p>
                </div>
            </div>
        )
    },
    args: {
        placeholder: 'Select date',
    },
}

// Uncontrolled picker
export const Uncontrolled: Story = {
    args: {
        defaultValue: new Date(2024, 0, 15),
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Uncontrolled picker">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Different views
export const DayMonthYear: Story = {
    args: {
        views: ['day', 'month', 'year'],
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Day, Month, Year views">
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const MonthYearOnly: Story = {
    args: {
        views: ['month', 'year'],
        placeholder: 'Select month and year',
    },
    render: (args) => (
        <FormControl label="Month and Year only">
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const YearOnly: Story = {
    args: {
        views: ['year'],
        placeholder: 'Select year',
    },
    render: (args) => (
        <FormControl label="Year only">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Open to specific view
export const OpenToYear: Story = {
    args: {
        openTo: 'year',
        views: ['year', 'month', 'day'],
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Open to year view">
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const OpenToMonth: Story = {
    args: {
        openTo: 'month',
        views: ['month', 'day'],
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Open to month view">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Years order
export const YearsDescending: Story = {
    args: {
        openTo: 'year',
        views: ['year', 'month', 'day'],
        yearsOrder: 'desc',
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Years in descending order">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Landscape orientation
export const Landscape: Story = {
    args: {
        orientation: 'landscape',
        placeholder: 'Select date',
    },
    render: (args) => (
        <FormControl label="Landscape orientation">
            <DatePicker {...args} />
        </FormControl>
    ),
    parameters: {
        layout: 'padded',
    },
}

// With constraints
export const WithMinDate: Story = {
    args: {
        minDate: new Date(),
        placeholder: 'Select date from today',
    },
    render: (args) => (
        <FormControl label="Minimum date" helperText="Cannot select past dates">
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const WithMaxDate: Story = {
    args: {
        maxDate: new Date(2024, 11, 31),
        placeholder: 'Select date before end of year',
    },
    render: (args) => (
        <FormControl
            label="Maximum date"
            helperText="Cannot select dates after Dec 31, 2024"
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const WithDateRange: Story = {
    args: {
        minDate: new Date(2024, 0, 1),
        maxDate: new Date(2024, 11, 31),
        placeholder: 'Select date in 2024',
    },
    render: (args) => (
        <FormControl label="Date range" helperText="Select any date in 2024">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Disabled dates
export const DisabledWeekends: Story = {
    args: {
        shouldDisableDate: (date: Date) =>
            date.getDay() === 0 || date.getDay() === 6,
        placeholder: 'Select a weekday',
    },
    render: (args) => (
        <FormControl
            label="Weekends disabled"
            helperText="Weekends are not available"
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const DisabledPastDates: Story = {
    args: {
        shouldDisableDate: (date: Date) => date < new Date(),
        placeholder: 'Select future date',
    },
    render: (args) => (
        <FormControl
            label="Past dates disabled"
            helperText="Cannot select past dates"
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Form states
export const Disabled: Story = {
    args: {
        value: new Date(),
        disabled: true,
    },
    render: (args) => (
        <FormControl
            label="Disabled picker"
            helperText="This field is disabled"
            disabled
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const ReadOnly: Story = {
    args: {
        value: new Date(),
        readOnly: true,
    },
    render: (args) => (
        <FormControl
            label="Read-only picker"
            helperText="This field is read-only"
        >
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const Clearable: Story = {
    render: (args) => {
        const [value, setValue] = useState<Date | null>(new Date())

        return (
            <div className="space-y-4">
                <FormControl label="Clearable picker">
                    <DatePicker {...args} value={value} onChange={setValue} />
                </FormControl>
                <div className="p-4 bg-surface-elevated rounded-md">
                    <p className="text-sm font-medium">Selected date:</p>
                    <p className="text-lg">
                        {value?.toLocaleDateString() || 'None'}
                    </p>
                </div>
            </div>
        )
    },
    args: {
        clearable: true,
        placeholder: 'Select date or clear',
    },
}

export const Error: Story = {
    args: {
        placeholder: 'MM/DD/YYYY',
    },
    render: (args) => (
        <FormControl
            label="Date of birth"
            error="You must be at least 18 years old"
        >
            <DatePicker {...args} aria-invalid={true} />
        </FormControl>
    ),
}

// Different sizes
export const Small: Story = {
    args: {
        size: 'sm',
        placeholder: 'MM/DD/YYYY',
    },
    render: (args) => (
        <FormControl label="Small picker" size="sm">
            <DatePicker {...args} />
        </FormControl>
    ),
}

export const Large: Story = {
    args: {
        size: 'lg',
        placeholder: 'MM/DD/YYYY',
    },
    render: (args) => (
        <FormControl label="Large picker" size="lg">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Full width
export const FullWidth: Story = {
    args: {
        placeholder: 'MM/DD/YYYY',
    },
    render: (args) => (
        <FormControl
            label="Full width picker"
            helperText="This picker takes full width"
            fullWidth
        >
            <DatePicker {...args} />
        </FormControl>
    ),
    parameters: {
        layout: 'padded',
    },
}

// Localization
export const FrenchLocale: Story = {
    args: {
        locale: 'fr-FR',
        placeholder: 'JJ/MM/AAAA',
    },
    render: (args) => (
        <FormControl label="French locale" helperText="Format fran\u00e7ais">
            <DatePicker {...args} />
        </FormControl>
    ),
}

// Form integration example
export const FormExample: Story = {
    render: () => {
        const [formData, setFormData] = useState({
            startDate: null as Date | null,
            endDate: null as Date | null,
            birthDate: null as Date | null,
        })

        const [errors, setErrors] = useState<Record<string, string>>({})

        const validateForm = () => {
            const newErrors: Record<string, string> = {}

            if (!formData.startDate) {
                newErrors.startDate = 'Start date is required'
            }

            if (!formData.endDate) {
                newErrors.endDate = 'End date is required'
            } else if (
                formData.startDate &&
                formData.endDate <= formData.startDate
            ) {
                newErrors.endDate = 'End date must be after start date'
            }

            if (!formData.birthDate) {
                newErrors.birthDate = 'Date of birth is required'
            } else {
                const age =
                    new Date().getFullYear() - formData.birthDate.getFullYear()
                if (age < 18) {
                    newErrors.birthDate = 'You must be at least 18 years old'
                }
            }

            setErrors(newErrors)
            return Object.keys(newErrors).length === 0
        }

        return (
            <div className="w-full max-w-md space-y-6 p-6 bg-surface rounded-lg border">
                <h3 className="text-lg font-medium">Event Registration</h3>

                <FormControl
                    label="Start Date"
                    helperText="When does your event start?"
                    error={errors.startDate}
                >
                    <DatePicker
                        value={formData.startDate}
                        onChange={(date) =>
                            setFormData((prev) => ({
                                ...prev,
                                startDate: date,
                            }))
                        }
                        aria-invalid={Boolean(errors.startDate)}
                    />
                </FormControl>

                <FormControl
                    label="End Date"
                    helperText="When does your event end?"
                    error={errors.endDate}
                >
                    <DatePicker
                        value={formData.endDate}
                        onChange={(date) =>
                            setFormData((prev) => ({
                                ...prev,
                                endDate: date,
                            }))
                        }
                        minDate={formData.startDate || undefined}
                        aria-invalid={Boolean(errors.endDate)}
                    />
                </FormControl>

                <FormControl
                    label="Date of Birth"
                    helperText="You must be at least 18 years old"
                    error={errors.birthDate}
                >
                    <DatePicker
                        value={formData.birthDate}
                        onChange={(date) =>
                            setFormData((prev) => ({
                                ...prev,
                                birthDate: date,
                            }))
                        }
                        maxDate={new Date()}
                        openTo="year"
                        views={['year', 'month', 'day']}
                        aria-invalid={Boolean(errors.birthDate)}
                    />
                </FormControl>

                <button
                    onClick={validateForm}
                    className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                >
                    Submit Registration
                </button>

                {Object.keys(errors).length === 0 && (
                    <div className="p-4 bg-success/10 border border-success/20 rounded-md">
                        <p className="text-sm text-success">Form is valid!</p>
                    </div>
                )}
            </div>
        )
    },
    parameters: {
        layout: 'padded',
    },
}
