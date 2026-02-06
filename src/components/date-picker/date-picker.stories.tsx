import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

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
        fullWidth: {
            control: 'boolean',
            description: 'Make the DatePicker full width',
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

// Basic usage
export const Basic: Story = {
    args: {
        label: 'Basic date picker',
        placeholder: 'MM/DD/YYYY',
        helperText: 'Select your preferred date',
    },
}

// Controlled picker
export const Controlled: Story = {
    render: (args) => {
        const [value, setValue] = useState<Date | null>(new Date(2024, 0, 15))

        return (
            <div className="space-y-4">
                <DatePicker {...args} value={value} onChange={setValue} />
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
        label: 'Controlled picker',
        placeholder: 'Select date',
    },
}

// Uncontrolled picker
export const Uncontrolled: Story = {
    args: {
        label: 'Uncontrolled picker',
        defaultValue: new Date(2024, 0, 15),
        placeholder: 'Select date',
    },
}

// Different views
export const DayMonthYear: Story = {
    args: {
        label: 'Day, Month, Year views',
        views: ['day', 'month', 'year'],
        placeholder: 'Select date',
    },
}

export const MonthYearOnly: Story = {
    args: {
        label: 'Month and Year only',
        views: ['month', 'year'],
        placeholder: 'Select month and year',
    },
}

export const YearOnly: Story = {
    args: {
        label: 'Year only',
        views: ['year'],
        placeholder: 'Select year',
    },
}

// Open to specific view
export const OpenToYear: Story = {
    args: {
        label: 'Open to year view',
        openTo: 'year',
        views: ['year', 'month', 'day'],
        placeholder: 'Select date',
    },
}

export const OpenToMonth: Story = {
    args: {
        label: 'Open to month view',
        openTo: 'month',
        views: ['month', 'day'],
        placeholder: 'Select date',
    },
}

// Years order
export const YearsDescending: Story = {
    args: {
        label: 'Years in descending order',
        openTo: 'year',
        views: ['year', 'month', 'day'],
        yearsOrder: 'desc',
        placeholder: 'Select date',
    },
}

// Landscape orientation
export const Landscape: Story = {
    args: {
        label: 'Landscape orientation',
        orientation: 'landscape',
        placeholder: 'Select date',
    },
    parameters: {
        layout: 'padded',
    },
}

// With constraints
export const WithMinDate: Story = {
    args: {
        label: 'Minimum date',
        minDate: new Date(),
        placeholder: 'Select date from today',
        helperText: 'Cannot select past dates',
    },
}

export const WithMaxDate: Story = {
    args: {
        label: 'Maximum date',
        maxDate: new Date(2024, 11, 31),
        placeholder: 'Select date before end of year',
        helperText: 'Cannot select dates after Dec 31, 2024',
    },
}

export const WithDateRange: Story = {
    args: {
        label: 'Date range',
        minDate: new Date(2024, 0, 1),
        maxDate: new Date(2024, 11, 31),
        placeholder: 'Select date in 2024',
        helperText: 'Select any date in 2024',
    },
}

// Disabled dates
export const DisabledWeekends: Story = {
    args: {
        label: 'Weekends disabled',
        shouldDisableDate: (date) => date.getDay() === 0 || date.getDay() === 6,
        placeholder: 'Select a weekday',
        helperText: 'Weekends are not available',
    },
}

export const DisabledPastDates: Story = {
    args: {
        label: 'Past dates disabled',
        shouldDisableDate: (date) => date < new Date(),
        placeholder: 'Select future date',
        helperText: 'Cannot select past dates',
    },
}

// Form states
export const Disabled: Story = {
    args: {
        label: 'Disabled picker',
        value: new Date(),
        disabled: true,
        helperText: 'This field is disabled',
    },
}

export const ReadOnly: Story = {
    args: {
        label: 'Read-only picker',
        value: new Date(),
        readOnly: true,
        helperText: 'This field is read-only',
    },
}

export const Clearable: Story = {
    render: (args) => {
        const [value, setValue] = useState<Date | null>(new Date())

        return (
            <div className="space-y-4">
                <DatePicker {...args} value={value} onChange={setValue} />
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
        label: 'Clearable picker',
        clearable: true,
        placeholder: 'Select date or clear',
    },
}

export const Error: Story = {
    args: {
        label: 'Date of birth',
        error: 'You must be at least 18 years old',
        placeholder: 'MM/DD/YYYY',
    },
}

// Different sizes
export const Small: Story = {
    args: {
        label: 'Small picker',
        size: 'sm',
        placeholder: 'MM/DD/YYYY',
    },
}

export const Large: Story = {
    args: {
        label: 'Large picker',
        size: 'lg',
        placeholder: 'MM/DD/YYYY',
    },
}

// Full width
export const FullWidth: Story = {
    args: {
        label: 'Full width picker',
        fullWidth: true,
        placeholder: 'MM/DD/YYYY',
        helperText: 'This picker takes full width',
    },
    parameters: {
        layout: 'padded',
    },
}

// Localization
export const FrenchLocale: Story = {
    args: {
        label: 'French locale',
        locale: 'fr-FR',
        placeholder: 'JJ/MM/AAAA',
        helperText: 'Format français',
    },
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

                <DatePicker
                    label="Start Date"
                    value={formData.startDate}
                    onChange={(date) =>
                        setFormData((prev) => ({ ...prev, startDate: date }))
                    }
                    error={errors.startDate}
                    helperText="When does your event start?"
                />

                <DatePicker
                    label="End Date"
                    value={formData.endDate}
                    onChange={(date) =>
                        setFormData((prev) => ({ ...prev, endDate: date }))
                    }
                    error={errors.endDate}
                    helperText="When does your event end?"
                    minDate={formData.startDate || undefined}
                />

                <DatePicker
                    label="Date of Birth"
                    value={formData.birthDate}
                    onChange={(date) =>
                        setFormData((prev) => ({ ...prev, birthDate: date }))
                    }
                    error={errors.birthDate}
                    helperText="You must be at least 18 years old"
                    maxDate={new Date()}
                    openTo="year"
                    views={['year', 'month', 'day']}
                />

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
