import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Slider } from './slider'

const meta = {
    title: 'Components/Slider',
    component: Slider,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        orientation: { control: 'select', options: ['horizontal', 'vertical'] },
        min: { control: 'number' },
        max: { control: 'number' },
        step: { control: 'number' },
        color: {
            control: 'select',
            options: ['primary', 'secondary', 'error', 'success'],
        },
        marks: { control: 'boolean' },
        valueLabelDisplay: {
            control: 'select',
            options: ['auto', 'on', 'off'],
        },
        track: {
            control: 'select',
            options: ['normal', 'inverted', false],
        },
        disabled: { control: 'boolean' },
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[200px] items-center justify-center p-8">
                <div className="w-80">
                    <Story />
                </div>
            </div>
        ),
    ],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ---

export const Default: Story = {
    args: {
        label: 'Volume',
        defaultValue: 50,
    },
}

export const WithValueLabel: Story = {
    args: {
        label: 'Brightness',
        defaultValue: 75,
        valueLabelDisplay: 'on',
    },
}

export const AutoValueLabel: Story = {
    args: {
        label: 'Hover or drag to see label',
        defaultValue: 40,
        valueLabelDisplay: 'auto',
    },
}

// --- Discrete / Marks ---

export const DiscreteSlider: Story = {
    args: {
        label: 'Discrete Steps',
        defaultValue: 40,
        step: 10,
        marks: true,
        valueLabelDisplay: 'auto',
    },
}

export const WithMarks: Story = {
    args: {
        label: 'Temperature',
        defaultValue: 30,
        step: 10,
        marks: true,
        valueLabelDisplay: 'auto',
        markLabels: {
            0: '0°C',
            25: '25°C',
            50: '50°C',
            75: '75°C',
            100: '100°C',
        },
    },
}

export const CustomMarks: Story = {
    args: {
        label: 'Rating',
        defaultValue: 3,
        min: 0,
        max: 5,
        step: 1,
        marks: [0, 1, 2, 3, 4, 5],
        valueLabelDisplay: 'on',
        markLabels: {
            0: 'Poor',
            1: 'Fair',
            2: 'Good',
            3: 'Great',
            4: 'Excellent',
            5: 'Outstanding',
        },
    },
}

// --- Sizes ---

export const Small: Story = {
    args: {
        label: 'Opacity',
        defaultValue: 80,
        size: 'sm',
        valueLabelDisplay: 'on',
    },
}

export const Large: Story = {
    args: {
        label: 'Zoom',
        defaultValue: 100,
        min: 50,
        max: 200,
        size: 'lg',
        valueLabelDisplay: 'on',
        formatValue: (v) => `${v}%`,
    },
}

// --- Colors ---

export const ErrorColor: Story = {
    args: {
        label: 'Error Threshold',
        defaultValue: 85,
        color: 'error',
        valueLabelDisplay: 'on',
        formatValue: (v) => `${v}%`,
    },
}

export const SuccessColor: Story = {
    args: {
        label: 'Completion',
        defaultValue: 75,
        color: 'success',
        valueLabelDisplay: 'on',
        formatValue: (v) => `${v}% Done`,
    },
}

function AllColorsStory() {
    return (
        <div className="space-y-6 w-full">
            <Slider
                label="Primary"
                defaultValue={60}
                color="primary"
                valueLabelDisplay="on"
            />
            <Slider
                label="Secondary"
                defaultValue={45}
                color="secondary"
                valueLabelDisplay="on"
            />
            <Slider
                label="Error"
                defaultValue={80}
                color="error"
                valueLabelDisplay="on"
            />
            <Slider
                label="Success"
                defaultValue={70}
                color="success"
                valueLabelDisplay="on"
            />
        </div>
    )
}

export const AllColors: Story = {
    render: AllColorsStory,
}

// --- Track Variants ---

export const InvertedTrack: Story = {
    args: {
        label: 'Inverted Track',
        defaultValue: 30,
        track: 'inverted',
        valueLabelDisplay: 'on',
    },
}

export const NoTrack: Story = {
    args: {
        label: 'No Track Fill',
        defaultValue: 50,
        track: false,
        valueLabelDisplay: 'on',
    },
}

// --- Range ---

export const RangeSlider: Story = {
    args: {
        label: 'Price Range',
        defaultValue: [25, 75],
        step: 5,
        valueLabelDisplay: 'on',
        formatValue: (v) => `$${v}`,
    },
}

export const RangeWithMinDistance: Story = {
    args: {
        label: 'Distance (min 20 apart)',
        defaultValue: [30, 70],
        minDistance: 20,
        valueLabelDisplay: 'on',
    },
}

export const RangeDisableSwap: Story = {
    args: {
        label: 'No Swap Range',
        defaultValue: [20, 80],
        disableSwap: true,
        valueLabelDisplay: 'on',
    },
}

// --- Vertical ---

export const Vertical: Story = {
    args: {
        label: 'Vertical',
        defaultValue: 60,
        orientation: 'vertical',
        valueLabelDisplay: 'on',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[300px] items-center justify-center p-8">
                <div className="h-64">
                    <Story />
                </div>
            </div>
        ),
    ],
}

export const VerticalRange: Story = {
    args: {
        label: 'Vertical Range',
        defaultValue: [25, 75],
        orientation: 'vertical',
        valueLabelDisplay: 'on',
    },
    decorators: [
        (Story) => (
            <div className="flex min-h-[300px] items-center justify-center p-8">
                <div className="h-64">
                    <Story />
                </div>
            </div>
        ),
    ],
}

// --- Disabled ---

export const Disabled: Story = {
    args: {
        label: 'Disabled',
        defaultValue: 30,
        disabled: true,
    },
}

// --- Custom Step ---

export const CustomStep: Story = {
    args: {
        label: 'Fine Control',
        defaultValue: 0.5,
        min: 0,
        max: 2,
        step: 0.1,
        valueLabelDisplay: 'on',
        formatValue: (v) => v.toFixed(1),
    },
}

// --- Controlled ---

function ControlledSliderStory() {
    const [value, setValue] = useState(50)

    return (
        <div className="space-y-4">
            <Slider
                label="Controlled Slider"
                value={value}
                onChange={(v) => setValue(v as number)}
                valueLabelDisplay="on"
            />
            <div className="flex items-center gap-4">
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue(25)}
                >
                    Set 25
                </button>
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue(75)}
                >
                    Set 75
                </button>
                <span className="text-sm text-muted-foreground">
                    Value: <strong>{value}</strong>
                </span>
            </div>
        </div>
    )
}

export const Controlled: Story = {
    render: ControlledSliderStory,
}

function ControlledRangeStory() {
    const [value, setValue] = useState<[number, number]>([30, 70])

    return (
        <div className="space-y-4">
            <Slider
                label="Controlled Range"
                value={value}
                onChange={(v) => setValue(v as [number, number])}
                valueLabelDisplay="on"
            />
            <div className="flex items-center gap-4">
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue([10, 50])}
                >
                    10–50
                </button>
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue([50, 90])}
                >
                    50–90
                </button>
                <span className="text-sm text-muted-foreground">
                    Range:{' '}
                    <strong>
                        {value[0]}–{value[1]}
                    </strong>
                </span>
            </div>
        </div>
    )
}

export const ControlledRange: Story = {
    render: ControlledRangeStory,
}

// --- onChangeCommitted demo ---

function CommittedStory() {
    const [committed, setCommitted] = useState(50)
    const [live, setLive] = useState(50)

    return (
        <div className="space-y-4">
            <Slider
                label="Drag and release"
                value={live}
                onChange={(v) => setLive(v as number)}
                onChangeCommitted={(v) => setCommitted(v as number)}
                valueLabelDisplay="auto"
            />
            <div className="text-sm text-muted-foreground space-y-1">
                <p>
                    Live: <strong>{live}</strong>
                </p>
                <p>
                    Committed (on release): <strong>{committed}</strong>
                </p>
            </div>
        </div>
    )
}

export const OnChangeCommitted: Story = {
    render: CommittedStory,
}
