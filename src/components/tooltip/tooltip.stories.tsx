import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '../button'

import { Tooltip } from './tooltip'

const meta = {
    title: 'Components/Tooltip',
    component: Tooltip,
    tags: ['autodocs'],
    argTypes: {
        placement: {
            control: 'select',
            options: ['top', 'bottom', 'left', 'right'],
        },
        delayShow: { control: 'number' },
        delayHide: { control: 'number' },
        content: { control: 'text' },
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[200px] items-center justify-center">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        content: 'This is a tooltip',
        children: <Button variant="outlined">Hover me</Button>,
    },
}

export const Top: Story = {
    args: {
        content: 'Placed on top',
        placement: 'top',
        children: <Button variant="outlined">Top</Button>,
    },
}

export const Bottom: Story = {
    args: {
        content: 'Placed on bottom',
        placement: 'bottom',
        children: <Button variant="outlined">Bottom</Button>,
    },
}

export const Left: Story = {
    args: {
        content: 'Placed on left',
        placement: 'left',
        children: <Button variant="outlined">Left</Button>,
    },
}

export const Right: Story = {
    args: {
        content: 'Placed on right',
        placement: 'right',
        children: <Button variant="outlined">Right</Button>,
    },
}

export const LongContent: Story = {
    args: {
        content:
            'This is a longer tooltip message that wraps to multiple lines when it exceeds the max width.',
        children: <Button variant="outlined">Long tooltip</Button>,
    },
}

export const AllPlacements: Story = {
    args: {
        content: 'Tooltip',
        children: <Button variant="outlined">Hover me</Button>,
    },
    render: () => (
        <div className="flex items-center gap-4">
            {(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
                <Tooltip
                    key={placement}
                    content={`Tooltip on ${placement}`}
                    placement={placement}
                >
                    <Button variant="outlined">{placement}</Button>
                </Tooltip>
            ))}
        </div>
    ),
}
