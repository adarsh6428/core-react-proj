import type { Meta, StoryObj } from '@storybook/react-vite'

import {
    TextField,
    TEXT_FIELD_TYPES,
    TEXT_FIELD_SIZES,
    TEXT_FIELD_VARIANTS,
} from './text-field'

function SearchIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
        </svg>
    )
}

function MailIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    )
}

function PhoneIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
    )
}

function DollarIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <line x1="12" x2="12" y1="2" y2="22" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
    )
}

const meta = {
    title: 'Components/TextField',
    component: TextField,
    tags: ['autodocs'],
    args: {
        placeholder: 'Enter text...',
    },
    argTypes: {
        fieldType: { control: 'select', options: [...TEXT_FIELD_TYPES] },
        size: { control: 'select', options: [...TEXT_FIELD_SIZES] },
        variant: { control: 'radio', options: [...TEXT_FIELD_VARIANTS] },
        fullWidth: { control: 'boolean' },
        disabled: { control: 'boolean' },
        required: { control: 'boolean' },
        label: { control: 'text' },
        helperText: { control: 'text' },
        error: { control: 'text' },
        startAdornment: { table: { disable: true } },
        endAdornment: { table: { disable: true } },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof TextField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        label: 'Username',
        placeholder: 'Enter your username',
    },
}

export const WithHelperText: Story = {
    args: {
        label: 'Email',
        fieldType: 'email',
        placeholder: 'you@example.com',
        helperText: 'We will never share your email.',
    },
}

export const WithError: Story = {
    args: {
        label: 'Email',
        fieldType: 'email',
        placeholder: 'you@example.com',
        error: 'Please enter a valid email address.',
        defaultValue: 'invalid-email',
    },
}

export const Required: Story = {
    args: {
        label: 'Full Name',
        placeholder: 'John Doe',
        required: true,
    },
}

export const Disabled: Story = {
    args: {
        label: 'Disabled Field',
        placeholder: 'Cannot edit this',
        disabled: true,
        defaultValue: 'Disabled value',
    },
}

export const Password: Story = {
    args: {
        label: 'Password',
        fieldType: 'password',
        placeholder: 'Enter your password',
    },
}

export const Outlined: Story = {
    args: {
        label: 'Outlined Field',
        variant: 'outlined',
        placeholder: 'Outlined variant',
    },
}

export const Filled: Story = {
    args: {
        label: 'Filled Field',
        variant: 'filled',
        placeholder: 'Filled variant',
    },
}

export const Contained: Story = {
    args: {
        label: 'Contained Field',
        variant: 'contained',
        placeholder: 'Contained variant',
    },
}

export const Email: Story = {
    args: {
        label: 'Email Address',
        fieldType: 'email',
        placeholder: 'you@example.com',
        startAdornment: <MailIcon />,
    },
}

export const Phone: Story = {
    args: {
        label: 'Phone Number',
        fieldType: 'phone',
        placeholder: '+1 (555) 000-0000',
        startAdornment: <PhoneIcon />,
    },
}

export const Number: Story = {
    args: {
        label: 'Age',
        fieldType: 'number',
        placeholder: '25',
        helperText: 'Only numeric input allowed.',
    },
}

export const Amount: Story = {
    args: {
        label: 'Price',
        fieldType: 'amount',
        placeholder: '0.00',
        startAdornment: <DollarIcon />,
        helperText: 'Formats with thousand separators on blur.',
    },
}

export const WithStartAdornment: Story = {
    args: {
        label: 'Search',
        placeholder: 'Search...',
        startAdornment: <SearchIcon />,
    },
}

export const Small: Story = {
    args: {
        label: 'Small Field',
        size: 'sm',
        placeholder: 'Small size',
    },
}

export const Large: Story = {
    args: {
        label: 'Large Field',
        size: 'lg',
        placeholder: 'Large size',
    },
}

export const FullWidth: Story = {
    args: {
        label: 'Full Width',
        fullWidth: true,
        placeholder: 'This field takes full width',
    },
}

export const AllFieldTypes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXT_FIELD_TYPES.map((fieldType) => (
                <TextField
                    key={fieldType}
                    fieldType={fieldType}
                    label={
                        fieldType.charAt(0).toUpperCase() + fieldType.slice(1)
                    }
                    placeholder={`Enter ${fieldType}...`}
                    fullWidth
                />
            ))}
        </div>
    ),
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXT_FIELD_SIZES.map((size) => (
                <TextField
                    key={size}
                    size={size}
                    label={`Size: ${size}`}
                    placeholder={`${size} size field`}
                    fullWidth
                />
            ))}
        </div>
    ),
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-4 max-w-md">
            <TextField
                label="Full Name"
                placeholder="John Doe"
                required
                fullWidth
            />
            <TextField
                label="Email"
                fieldType="email"
                placeholder="you@example.com"
                startAdornment={<MailIcon />}
                required
                fullWidth
            />
            <TextField
                label="Phone"
                fieldType="phone"
                placeholder="+1 (555) 000-0000"
                startAdornment={<PhoneIcon />}
                fullWidth
            />
            <TextField
                label="Password"
                fieldType="password"
                placeholder="Create a password"
                required
                fullWidth
            />
            <TextField
                label="Annual Income"
                fieldType="amount"
                placeholder="0.00"
                startAdornment={<DollarIcon />}
                fullWidth
            />
        </form>
    ),
}
