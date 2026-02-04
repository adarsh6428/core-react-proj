import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button, BUTTON_SIZES, BUTTON_VARIANTS } from './button'

const meta = {
    title: 'Components/Button',
    component: Button,
    tags: ['autodocs'],
    args: {
        children: 'Button',
    },
    argTypes: {
        variant: { control: 'select', options: [...BUTTON_VARIANTS] },
        size: { control: 'select', options: [...BUTTON_SIZES] },
        fullWidth: { control: 'boolean' },
        disabled: { control: 'boolean' },
        onClick: { table: { disable: true } },
    },
    parameters: {
        docs: {
            source: { type: 'dynamic' },
        },
    },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Contained: Story = {
    args: { variant: 'contained' },
}

export const Outlined: Story = {
    args: { variant: 'outlined' },
}

export const Ghost: Story = {
    args: { variant: 'ghost' },
}

export const Link: Story = {
    args: { variant: 'link', children: 'Link button' },
}

export const Small: Story = {
    args: { size: 'sm', children: 'Small' },
}

export const Large: Story = {
    args: { size: 'lg', children: 'Large' },
}

export const FullWidth: Story = {
    args: { fullWidth: true, children: 'Full Width' },
}

export const Disabled: Story = {
    args: { disabled: true, children: 'Disabled' },
}

export const CombinedProps: Story = {
    args: {
        variant: 'outlined',
        size: 'lg',
        fullWidth: true,
        children: 'Submit',
    },
}

export const AllVariants: Story = {
    render: (args) => (
        <div className="flex flex-wrap items-center gap-4">
            {BUTTON_VARIANTS.map((variant) => (
                <Button key={variant} {...args} variant={variant}>
                    {variant}
                </Button>
            ))}
        </div>
    ),
}

export const AllSizes: Story = {
    render: (args) => (
        <div className="flex items-center gap-4">
            {BUTTON_SIZES.map((size) => (
                <Button key={size} {...args} size={size}>
                    {size}
                </Button>
            ))}
        </div>
    ),
}
