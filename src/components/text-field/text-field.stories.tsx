import type { Meta, StoryObj } from '@storybook/react-vite'

import { FormControl } from '../form-control'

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
        disabled: { control: 'boolean' },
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
        placeholder: 'Enter your username',
    },
    render: (args) => (
        <FormControl label="Username">
            <TextField {...args} />
        </FormControl>
    ),
}

export const WithHelperText: Story = {
    args: {
        fieldType: 'email',
        placeholder: 'you@example.com',
    },
    render: (args) => (
        <FormControl label="Email" helperText="We will never share your email.">
            <TextField {...args} />
        </FormControl>
    ),
}

export const WithError: Story = {
    args: {
        fieldType: 'email',
        placeholder: 'you@example.com',
        defaultValue: 'invalid-email',
    },
    render: (args) => (
        <FormControl label="Email" error="Please enter a valid email address.">
            <TextField {...args} aria-invalid={true} />
        </FormControl>
    ),
}

export const Required: Story = {
    args: {
        placeholder: 'John Doe',
    },
    render: (args) => (
        <FormControl label="Full Name" required>
            <TextField {...args} />
        </FormControl>
    ),
}

export const Disabled: Story = {
    args: {
        placeholder: 'Cannot edit this',
        disabled: true,
        defaultValue: 'Disabled value',
    },
    render: (args) => (
        <FormControl label="Disabled Field" disabled>
            <TextField {...args} />
        </FormControl>
    ),
}

export const Password: Story = {
    args: {
        fieldType: 'password',
        placeholder: 'Enter your password',
    },
    render: (args) => (
        <FormControl label="Password">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Outlined: Story = {
    args: {
        variant: 'outlined',
        placeholder: 'Outlined variant',
    },
    render: (args) => (
        <FormControl label="Outlined Field">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Filled: Story = {
    args: {
        variant: 'filled',
        placeholder: 'Filled variant',
    },
    render: (args) => (
        <FormControl label="Filled Field">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Contained: Story = {
    args: {
        variant: 'contained',
        placeholder: 'Contained variant',
    },
    render: (args) => (
        <FormControl label="Contained Field">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Email: Story = {
    args: {
        fieldType: 'email',
        placeholder: 'you@example.com',
        startAdornment: <MailIcon />,
    },
    render: (args) => (
        <FormControl label="Email Address">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Phone: Story = {
    args: {
        fieldType: 'phone',
        placeholder: '+1 (555) 000-0000',
        startAdornment: <PhoneIcon />,
    },
    render: (args) => (
        <FormControl label="Phone Number">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Number: Story = {
    args: {
        fieldType: 'number',
        placeholder: '25',
    },
    render: (args) => (
        <FormControl label="Age" helperText="Only numeric input allowed.">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Amount: Story = {
    args: {
        fieldType: 'amount',
        placeholder: '0.00',
        startAdornment: <DollarIcon />,
    },
    render: (args) => (
        <FormControl
            label="Price"
            helperText="Formats with thousand separators on blur."
        >
            <TextField {...args} />
        </FormControl>
    ),
}

export const WithStartAdornment: Story = {
    args: {
        placeholder: 'Search...',
        startAdornment: <SearchIcon />,
    },
    render: (args) => (
        <FormControl label="Search">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Small: Story = {
    args: {
        size: 'sm',
        placeholder: 'Small size',
    },
    render: (args) => (
        <FormControl label="Small Field" size="sm">
            <TextField {...args} />
        </FormControl>
    ),
}

export const Large: Story = {
    args: {
        size: 'lg',
        placeholder: 'Large size',
    },
    render: (args) => (
        <FormControl label="Large Field" size="lg">
            <TextField {...args} />
        </FormControl>
    ),
}

export const FullWidth: Story = {
    args: {
        placeholder: 'This field takes full width',
    },
    render: (args) => (
        <FormControl label="Full Width" fullWidth>
            <TextField {...args} />
        </FormControl>
    ),
}

export const AllFieldTypes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXT_FIELD_TYPES.map((fieldType) => (
                <FormControl
                    key={fieldType}
                    label={
                        fieldType.charAt(0).toUpperCase() + fieldType.slice(1)
                    }
                    fullWidth
                >
                    <TextField
                        fieldType={fieldType}
                        placeholder={`Enter ${fieldType}...`}
                    />
                </FormControl>
            ))}
        </div>
    ),
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXT_FIELD_SIZES.map((size) => (
                <FormControl
                    key={size}
                    label={`Size: ${size}`}
                    size={size}
                    fullWidth
                >
                    <TextField size={size} placeholder={`${size} size field`} />
                </FormControl>
            ))}
        </div>
    ),
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-4 max-w-md">
            <FormControl label="Full Name" required fullWidth>
                <TextField placeholder="John Doe" />
            </FormControl>
            <FormControl label="Email" required fullWidth>
                <TextField
                    fieldType="email"
                    placeholder="you@example.com"
                    startAdornment={<MailIcon />}
                />
            </FormControl>
            <FormControl label="Phone" fullWidth>
                <TextField
                    fieldType="phone"
                    placeholder="+1 (555) 000-0000"
                    startAdornment={<PhoneIcon />}
                />
            </FormControl>
            <FormControl label="Password" required fullWidth>
                <TextField
                    fieldType="password"
                    placeholder="Create a password"
                />
            </FormControl>
            <FormControl label="Annual Income" fullWidth>
                <TextField
                    fieldType="amount"
                    placeholder="0.00"
                    startAdornment={<DollarIcon />}
                />
            </FormControl>
        </form>
    ),
}
