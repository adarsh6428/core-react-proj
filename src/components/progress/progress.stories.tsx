import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

import { Progress } from './progress'

const meta = {
    title: 'Components/Progress',
    component: Progress,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'select', options: ['linear', 'circular'] },
        mode: {
            control: 'select',
            options: ['determinate', 'indeterminate', 'buffer'],
        },
        color: {
            control: 'select',
            options: ['primary', 'secondary', 'error', 'success'],
        },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        value: { control: { type: 'range', min: 0, max: 100 } },
        bufferValue: { control: { type: 'range', min: 0, max: 100 } },
        showLabel: { control: 'boolean' },
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <div className="w-80">
                    <Story />
                </div>
            </div>
        ),
    ],
} satisfies Meta<typeof Progress>

export default meta
type Story = StoryObj<typeof meta>

// --- Linear ---

export const LinearIndeterminate: Story = {
    args: {
        variant: 'linear',
        mode: 'indeterminate',
    },
}

export const LinearDeterminate: Story = {
    args: {
        variant: 'linear',
        mode: 'determinate',
        value: 60,
    },
}

export const LinearBuffer: Story = {
    args: {
        variant: 'linear',
        mode: 'buffer',
        value: 40,
        bufferValue: 70,
    },
}

// --- Circular ---

export const CircularIndeterminate: Story = {
    args: {
        variant: 'circular',
        mode: 'indeterminate',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

export const CircularDeterminate: Story = {
    args: {
        variant: 'circular',
        mode: 'determinate',
        value: 75,
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

export const CircularWithLabel: Story = {
    args: {
        variant: 'circular',
        mode: 'determinate',
        value: 68,
        showLabel: true,
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

// --- Sizes ---

function AllSizesLinearStory() {
    return (
        <div className="space-y-6 w-full">
            <div>
                <p className="text-xs text-muted-foreground mb-2">Small</p>
                <Progress
                    variant="linear"
                    mode="determinate"
                    value={60}
                    size="sm"
                />
            </div>
            <div>
                <p className="text-xs text-muted-foreground mb-2">Medium</p>
                <Progress
                    variant="linear"
                    mode="determinate"
                    value={60}
                    size="md"
                />
            </div>
            <div>
                <p className="text-xs text-muted-foreground mb-2">Large</p>
                <Progress
                    variant="linear"
                    mode="determinate"
                    value={60}
                    size="lg"
                />
            </div>
        </div>
    )
}

export const LinearSizes: Story = {
    render: AllSizesLinearStory,
}

function AllSizesCircularStory() {
    return (
        <div className="flex items-end gap-8">
            <div className="text-center">
                <Progress
                    variant="circular"
                    mode="determinate"
                    value={75}
                    size="sm"
                    showLabel
                />
                <p className="text-xs text-muted-foreground mt-2">Small</p>
            </div>
            <div className="text-center">
                <Progress
                    variant="circular"
                    mode="determinate"
                    value={75}
                    size="md"
                    showLabel
                />
                <p className="text-xs text-muted-foreground mt-2">Medium</p>
            </div>
            <div className="text-center">
                <Progress
                    variant="circular"
                    mode="determinate"
                    value={75}
                    size="lg"
                    showLabel
                />
                <p className="text-xs text-muted-foreground mt-2">Large</p>
            </div>
        </div>
    )
}

export const CircularSizes: Story = {
    render: AllSizesCircularStory,
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

// --- Colors ---

function AllColorsLinearStory() {
    return (
        <div className="space-y-4 w-full">
            <Progress
                variant="linear"
                mode="determinate"
                value={70}
                color="primary"
            />
            <Progress
                variant="linear"
                mode="determinate"
                value={70}
                color="secondary"
            />
            <Progress
                variant="linear"
                mode="determinate"
                value={70}
                color="error"
            />
            <Progress
                variant="linear"
                mode="determinate"
                value={70}
                color="success"
            />
        </div>
    )
}

export const LinearColors: Story = {
    render: AllColorsLinearStory,
}

function AllColorsCircularStory() {
    return (
        <div className="flex items-center gap-6">
            <Progress variant="circular" mode="indeterminate" color="primary" />
            <Progress
                variant="circular"
                mode="indeterminate"
                color="secondary"
            />
            <Progress variant="circular" mode="indeterminate" color="error" />
            <Progress variant="circular" mode="indeterminate" color="success" />
        </div>
    )
}

export const CircularColors: Story = {
    render: AllColorsCircularStory,
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

// --- Animated demo ---

function AnimatedLinearStory() {
    const [value, setValue] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setValue((prev) => (prev >= 100 ? 0 : prev + 5))
        }, 500)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="space-y-2 w-full">
            <Progress variant="linear" mode="determinate" value={value} />
            <p className="text-sm text-muted-foreground text-center">
                {value}%
            </p>
        </div>
    )
}

export const AnimatedLinear: Story = {
    render: AnimatedLinearStory,
}

function AnimatedCircularStory() {
    const [value, setValue] = useState(0)

    useEffect(() => {
        const timer = setInterval(() => {
            setValue((prev) => (prev >= 100 ? 0 : prev + 5))
        }, 500)
        return () => clearInterval(timer)
    }, [])

    return (
        <Progress
            variant="circular"
            mode="determinate"
            value={value}
            size="lg"
            showLabel
        />
    )
}

export const AnimatedCircular: Story = {
    render: AnimatedCircularStory,
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

// --- Buffer animated demo ---

function AnimatedBufferStory() {
    const [value, setValue] = useState(0)
    const [buffer, setBuffer] = useState(10)

    useEffect(() => {
        const timer = setInterval(() => {
            setValue((prev) => {
                if (prev >= 100) return 0
                return prev + 2
            })
            setBuffer((prev) => {
                if (prev >= 100) return 15
                return prev + 5
            })
        }, 500)
        return () => clearInterval(timer)
    }, [])

    return (
        <div className="space-y-2 w-full">
            <Progress
                variant="linear"
                mode="buffer"
                value={value}
                bufferValue={buffer}
            />
            <p className="text-sm text-muted-foreground text-center">
                Playing: {value}% · Buffered: {buffer}%
            </p>
        </div>
    )
}

export const AnimatedBuffer: Story = {
    render: AnimatedBufferStory,
}

// --- Custom label ---

export const CustomLabel: Story = {
    args: {
        variant: 'circular',
        mode: 'determinate',
        value: 3.5,
        showLabel: true,
        formatLabel: (v) => `${v}GB`,
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[120px] items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}
