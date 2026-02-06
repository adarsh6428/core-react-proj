import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '../button'

import { Menu } from './menu'

const meta = {
    title: 'Components/Menu',
    component: Menu,
    tags: ['autodocs'],
    argTypes: {
        placement: {
            control: 'select',
            options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
        },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[300px] items-start justify-center pt-8">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        trigger: <Button variant="outlined">Options</Button>,
        items: [
            { label: 'Edit', onSelect: () => console.log('Edit') },
            { label: 'Duplicate', onSelect: () => console.log('Duplicate') },
            { type: 'separator' },
            {
                label: 'Delete',
                onSelect: () => console.log('Delete'),
                variant: 'danger',
            },
        ],
    },
}

export const WithDisabledItems: Story = {
    args: {
        trigger: <Button variant="outlined">Actions</Button>,
        items: [
            { label: 'Copy', onSelect: () => console.log('Copy') },
            {
                label: 'Paste',
                onSelect: () => console.log('Paste'),
                disabled: true,
            },
            { type: 'separator' },
            {
                label: 'Delete',
                onSelect: () => console.log('Delete'),
                variant: 'danger',
            },
        ],
    },
}

export const Small: Story = {
    args: {
        trigger: (
            <Button variant="outlined" size="sm">
                Menu
            </Button>
        ),
        size: 'sm',
        items: [
            { label: 'Item 1', onSelect: () => {} },
            { label: 'Item 2', onSelect: () => {} },
            { label: 'Item 3', onSelect: () => {} },
        ],
    },
}

export const Large: Story = {
    args: {
        trigger: (
            <Button variant="outlined" size="lg">
                Menu
            </Button>
        ),
        size: 'lg',
        items: [
            { label: 'Profile', onSelect: () => {} },
            { label: 'Settings', onSelect: () => {} },
            { type: 'separator' },
            { label: 'Sign out', onSelect: () => {}, variant: 'danger' },
        ],
    },
}

export const BottomEnd: Story = {
    args: {
        trigger: <Button variant="outlined">Bottom End</Button>,
        placement: 'bottom-end',
        items: [
            { label: 'Option A', onSelect: () => {} },
            { label: 'Option B', onSelect: () => {} },
            { label: 'Option C', onSelect: () => {} },
        ],
    },
}

export const ManyItems: Story = {
    args: {
        trigger: <Button variant="outlined">Many Items</Button>,
        items: Array.from({ length: 10 }, (_, i) => ({
            label: `Item ${i + 1}`,
            onSelect: () => console.log(`Selected item ${i + 1}`),
        })),
    },
}
