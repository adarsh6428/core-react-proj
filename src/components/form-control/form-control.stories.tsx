import type { Meta, StoryObj } from '@storybook/react-vite'

import { TextField } from '../text-field'

import { FORM_CONTROL_SIZES, FormControl } from './form-control'

const meta = {
    title: 'Components/FormControl',
    component: FormControl,
    tags: ['autodocs'],
    args: {
        children: <TextField placeholder="Enter text..." />,
    },
    argTypes: {
        label: { control: 'text' },
        helperText: { control: 'text' },
        error: { control: 'text' },
        required: { control: 'boolean' },
        disabled: { control: 'boolean' },
        fullWidth: { control: 'boolean' },
        size: { control: 'select', options: [...FORM_CONTROL_SIZES] },
        children: { table: { disable: true } },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof FormControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        label: 'Username',
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField placeholder="Enter your username" />
        </FormControl>
    ),
}

export const WithHelperText: Story = {
    args: {
        label: 'Email',
        helperText: 'We will never share your sdadsadadsemail.',
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField fieldType="email" placeholder="you@example.com" />
        </FormControl>
    ),
}

export const WithError: Story = {
    args: {
        label: 'Email',
        error: 'Please enter a valid email address.',
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField
                fieldType="email"
                placeholder="you@example.com"
                defaultValue="invalid-email"
                aria-invalid={true}
            />
        </FormControl>
    ),
}

export const Required: Story = {
    args: {
        label: 'Full Name',
        required: true,
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField placeholder="John Doe" />
        </FormControl>
    ),
}

export const Disabled: Story = {
    args: {
        label: 'Disabled Field',
        disabled: true,
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField
                placeholder="Cannot edit this"
                disabled
                defaultValue="Disabled value"
            />
        </FormControl>
    ),
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {FORM_CONTROL_SIZES.map((size) => (
                <FormControl key={size} label={`Size: ${size}`} size={size}>
                    <TextField size={size} placeholder={`${size} size field`} />
                </FormControl>
            ))}
        </div>
    ),
}

export const FullWidth: Story = {
    args: {
        label: 'Full Width',
        fullWidth: true,
    },
    render: (args) => (
        <FormControl {...args}>
            <TextField placeholder="This field takes full width" />
        </FormControl>
    ),
}
