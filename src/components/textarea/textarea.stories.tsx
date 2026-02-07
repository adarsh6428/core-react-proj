import type { Meta, StoryObj } from '@storybook/react-vite'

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
        fullWidth: { control: 'boolean' },
        disabled: { control: 'boolean' },
        required: { control: 'boolean' },
        autoResize: { control: 'boolean' },
        showCount: { control: 'boolean' },
        label: { control: 'text' },
        helperText: { control: 'text' },
        error: { control: 'text' },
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
        label: 'Description',
        placeholder: 'Enter a description...',
    },
}

export const WithHelperText: Story = {
    args: {
        label: 'Bio',
        placeholder: 'Tell us about yourself...',
        helperText: 'Write a brief description about yourself.',
    },
}

export const WithError: Story = {
    args: {
        label: 'Message',
        placeholder: 'Enter your message...',
        error: 'Message is required.',
    },
}

export const Required: Story = {
    args: {
        label: 'Feedback',
        placeholder: 'Share your feedback...',
        required: true,
    },
}

export const Disabled: Story = {
    args: {
        label: 'Notes',
        placeholder: 'Cannot edit this',
        disabled: true,
        defaultValue: 'This field is disabled and cannot be edited.',
    },
}

export const WithCharacterCount: Story = {
    args: {
        label: 'Tweet',
        placeholder: "What's happening?",
        showCount: true,
        maxLength: 280,
        helperText: 'Keep it short and sweet.',
    },
}

export const AutoResize: Story = {
    args: {
        label: 'Comments',
        placeholder: 'Type to see auto-resize...',
        autoResize: true,
        maxRows: 5,
    },
}

export const Outlined: Story = {
    args: {
        label: 'Description',
        placeholder: 'Outlined variant',
        variant: 'outlined',
    },
}

export const Filled: Story = {
    args: {
        label: 'Description',
        placeholder: 'Filled variant',
        variant: 'filled',
    },
}

export const Contained: Story = {
    args: {
        label: 'Description',
        placeholder: 'Contained variant',
        variant: 'contained',
    },
}

export const AutoResizeWithMaxRows: Story = {
    args: {
        label: 'Limited Growth',
        placeholder: 'Type to see auto-resize with max rows...',
        autoResize: true,
        maxRows: 5,
        helperText: 'Grows up to 5 rows, then scrolls.',
    },
}

export const Small: Story = {
    args: {
        label: 'Small Textarea',
        size: 'sm',
        placeholder: 'Small size',
    },
}

export const Large: Story = {
    args: {
        label: 'Large Textarea',
        size: 'lg',
        placeholder: 'Large size',
    },
}

export const FullWidth: Story = {
    args: {
        label: 'Full Width',
        fullWidth: true,
        placeholder: 'This textarea takes full width',
    },
}

export const AllSizes: Story = {
    render: () => (
        <div className="flex flex-col gap-6">
            {TEXTAREA_SIZES.map((size) => (
                <Textarea
                    key={size}
                    size={size}
                    label={`Size: ${size}`}
                    placeholder={`${size} size textarea`}
                    fullWidth
                />
            ))}
        </div>
    ),
}

export const FormExample: Story = {
    render: () => (
        <form className="flex flex-col gap-4 max-w-md">
            <Textarea
                label="Subject"
                placeholder="Brief subject line..."
                required
                fullWidth
            />
            <Textarea
                label="Message"
                placeholder="Your detailed message..."
                autoResize
                maxRows={10}
                required
                fullWidth
            />
            <Textarea
                label="Additional Notes"
                placeholder="Any other information..."
                showCount
                maxLength={500}
                fullWidth
            />
        </form>
    ),
}

export const WithLongContent: Story = {
    args: {
        label: 'Long Content',
        fullWidth: true,
        defaultValue: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.`,
    },
}
