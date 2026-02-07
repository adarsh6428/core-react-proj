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
        min: { control: 'number', min: 0, max: 100 },
        max: { control: 'number', min: 1, max: 200 },
        step: { control: 'number', min: 0.1, max: 10, step: 0.1 },
        color: {
            control: 'select',
            options: ['primary', 'secondary', 'error', 'success'],
        },
        marks: { control: 'boolean' },
        valueLabelDisplay: {
            control: 'select',
            options: ['auto', 'on', 'off'],
        },
        showValue: { control: 'boolean' },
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

export const Default: Story = {
    args: {
        label: 'Volume',
        defaultValue: 50,
        min: 0,
        max: 100,
        step: 1,
    },
}

export const WithValueLabel: Story = {
    args: {
        label: 'Brightness',
        defaultValue: 75,
        min: 0,
        max: 100,
        step: 5,
        valueLabelDisplay: 'on',
    },
}

export const WithMarks: Story = {
    args: {
        label: 'Temperature',
        defaultValue: 30,
        min: 0,
        max: 100,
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

export const DiscreteSlider: Story = {
    args: {
        label: 'Discrete Steps',
        defaultValue: 40,
        min: 0,
        max: 100,
        step: 20,
        marks: true,
        valueLabelDisplay: 'auto',
    },
}

export const ColorVariants: Story = {
    args: {
        label: 'Color Variants',
        defaultValue: 60,
        min: 0,
        max: 100,
        valueLabelDisplay: 'on',
    },
}

export const ErrorSlider: Story = {
    args: {
        label: 'Error Threshold',
        defaultValue: 85,
        min: 0,
        max: 100,
        color: 'error',
        valueLabelDisplay: 'on',
        formatValue: (value) => `${value}% (Critical)`,
    },
}

export const SuccessSlider: Story = {
    args: {
        label: 'Completion',
        defaultValue: 75,
        min: 0,
        max: 100,
        color: 'success',
        valueLabelDisplay: 'on',
        formatValue: (value) => `${value}% Complete`,
    },
}

export const CustomMarks: Story = {
    args: {
        label: 'Custom Scale',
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

export const Small: Story = {
    args: {
        label: 'Opacity',
        defaultValue: 80,
        min: 0,
        max: 100,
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
        formatValue: (value) => `${value}%`,
    },
}

export const Disabled: Story = {
    args: {
        label: 'Disabled Slider',
        defaultValue: 30,
        disabled: true,
    },
}

export const Vertical: Story = {
    args: {
        label: 'Vertical Slider',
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

export const RangeSlider: Story = {
    args: {
        label: 'Price Range',
        defaultValue: [25, 75],
        min: 0,
        max: 100,
        step: 5,
        valueLabelDisplay: 'on',
        formatValue: (value) => `$${value}`,
    },
}

export const RangeWithoutLabel: Story = {
    args: {
        defaultValue: [20, 80],
        min: 0,
        max: 100,
        step: 10,
    },
}

export const CustomStep: Story = {
    args: {
        label: 'Custom Step',
        defaultValue: 0.5,
        min: 0,
        max: 2,
        step: 0.1,
        showValue: true,
        formatValue: (value) => value.toFixed(1),
    },
}

export const LargeRange: Story = {
    args: {
        label: 'Year Range',
        defaultValue: [2000, 2024],
        min: 1990,
        max: 2030,
        step: 1,
        showValue: true,
    },
}

function ControlledSliderStory() {
    const [value, setValue] = useState(50)

    return (
        <div className="space-y-4">
            <Slider
                label="Controlled Slider"
                value={value}
                onChange={(newValue) => setValue(newValue as number)}
                min={0}
                max={100}
                showValue
            />
            <div className="flex items-center gap-4">
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue(25)}
                >
                    Set to 25
                </button>
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue(75)}
                >
                    Set to 75
                </button>
                <span className="text-sm text-muted-foreground">
                    Current: <strong>{value}</strong>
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
                onChange={(newValue) => setValue(newValue as [number, number])}
                min={0}
                max={100}
                showValue
            />
            <div className="flex items-center gap-4">
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue([10, 50])}
                >
                    Set to 10-50
                </button>
                <button
                    className="px-3 py-1 text-sm border rounded-md hover:bg-foreground/5"
                    onClick={() => setValue([50, 90])}
                >
                    Set to 50-90
                </button>
                <span className="text-sm text-muted-foreground">
                    Range:{' '}
                    <strong>
                        {value[0]} - {value[1]}
                    </strong>
                </span>
            </div>
        </div>
    )
}

export const ControlledRange: Story = {
    render: ControlledRangeStory,
}

export const VerticalRange: Story = {
    args: {
        label: 'Vertical Range',
        defaultValue: [25, 75],
        min: 0,
        max: 100,
        orientation: 'vertical',
        showValue: true,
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
