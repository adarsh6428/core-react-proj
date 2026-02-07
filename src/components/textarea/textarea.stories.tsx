import type { Meta, StoryObj } from '@storybook/react-vite'

import { FormControl } from '../form-control'

import { Textarea, TEXTAREA_SIZES, TEXTAREA_VARIANTS } from './textarea'

const meta = {
    title: 'Components/Textarea',
    component: Textarea,
    tags: ['autodocs'],
    args: {
        placeholder: 'Enter text...',
    },
    argTypes: {
        size: { control: 'select', options: [...TEXTAREA_SIZES] },
        variant: { control: 'radio', options: [...TEXTAREA_VARIANTS] },
        disabled: { control: 'boolean' },
        autoResize: { control: 'boolean' },
        showCount: { control: 'boolean' },
        maxRows: { control: 'number' },
        maxLength: { control: 'number' },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        placeholder: 'Enter a description...',
    },
    render: (args) => (
        <FormControl label="Description">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const WithHelperText: Story = {
    args: {
        placeholder: 'Tell us about yourself...',
    },
    render: (args) => (
        <FormControl
            label="Bio"
            helperText="Write a brief description about yourself."
        >
            <Textarea {...args} />
        </FormControl>
    ),
}

export const WithError: Story = {
    args: {
        placeholder: 'Enter your message...',
    },
    render: (args) => (
        <FormControl label="Message" error="Message is required.">
            <Textarea {...args} aria-invalid={true} />
        </FormControl>
    ),
}

export const Required: Story = {
    args: {
        placeholder: 'Share your feedback...',
    },
    render: (args) => (
        <FormControl label="Feedback" required>
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Disabled: Story = {
    args: {
        placeholder: 'Cannot edit this',
        disabled: true,
        defaultValue: 'This field is disabled and cannot be edited.',
    },
    render: (args) => (
        <FormControl label="Notes" disabled>
            <Textarea {...args} />
        </FormControl>
    ),
}

export const WithCharacterCount: Story = {
    args: {
        placeholder: "What's happening?",
        showCount: true,
        maxLength: 280,
    },
    render: (args) => (
        <FormControl label="Tweet" helperText="Keep it short and sweet.">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const AutoResize: Story = {
    args: {
        placeholder: 'Type to see auto-resize...',
        autoResize: true,
        maxRows: 5,
    },
    render: (args) => (
        <FormControl label="Comments">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Outlined: Story = {
    args: {
        placeholder: 'Outlined variant',
        variant: 'outlined',
    },
    render: (args) => (
        <FormControl label="Description">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Filled: Story = {
    args: {
        placeholder: 'Filled variant',
        variant: 'filled',
    },
    render: (args) => (
        <FormControl label="Description">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Contained: Story = {
    args: {
        placeholder: 'Contained variant',
        variant: 'contained',
    },
    render: (args) => (
        <FormControl label="Description">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const AutoResizeWithMaxRows: Story = {
    args: {
        placeholder: 'Type to see auto-resize with max rows...',
        autoResize: true,
        maxRows: 5,
    },
    render: (args) => (
        <FormControl
            label="Limited Growth"
            helperText="Grows up to 5 rows, then scrolls."
        >
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Small: Story = {
    args: {
        size: 'sm',
        placeholder: 'Small size',
    },
    render: (args) => (
        <FormControl label="Small Textarea" size="sm">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const Large: Story = {
    args: {
        size: 'lg',
        placeholder: 'Large size',
    },
    render: (args) => (
        <FormControl label="Large Textarea" size="lg">
            <Textarea {...args} />
        </FormControl>
    ),
}

export const FullWidth: Story = {
    args: {
        placeholder: 'This textarea takes full width',
    },
    render: (args) => (
        <FormControl label="Full Width" fullWidth>
            <Textarea {...args} />
        </FormControl>
    ),
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXTAREA_SIZES.map((size) => (
                <FormControl
                    key={size}
                    label={`Size: ${size}`}
                    size={size}
                    fullWidth
                >
                    <Textarea
                        size={size}
                        placeholder={`${size} size textarea`}
                    />
                </FormControl>
            ))}
        </div>
    ),
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-4 max-w-md">
            <FormControl label="Subject" required fullWidth>
                <Textarea placeholder="Brief subject line..." />
            </FormControl>
            <FormControl label="Message" required fullWidth>
                <Textarea
                    placeholder="Your detailed message..."
                    autoResize
                    maxRows={10}
                />
            </FormControl>
            <FormControl label="Additional Notes" fullWidth>
                <Textarea
                    placeholder="Any other information..."
                    showCount
                    maxLength={500}
                />
            </FormControl>
        </form>
    ),
}

export const WithLongContent: Story = {
    args: {
        defaultValue: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.`,
    },
    render: (args) => (
        <FormControl label="Long Content" fullWidth>
            <Textarea {...args} />
        </FormControl>
    ),
}
