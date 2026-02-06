import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../button'

import { Stepper } from './stepper'

const sampleSteps = [
    { label: 'Account', description: 'Create your account' },
    { label: 'Personal Info', description: 'Enter your details' },
    { label: 'Payment', description: 'Add payment method' },
    { label: 'Confirmation', description: 'Review and submit' },
]

const meta = {
    title: 'Components/Stepper',
    component: Stepper,
    tags: ['autodocs'],
    argTypes: {
        orientation: {
            control: 'select',
            options: ['horizontal', 'vertical'],
        },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        activeStep: { control: { type: 'number', min: 0, max: 4 } },
    },
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 1,
    },
}

export const FirstStep: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 0,
    },
}

export const LastStep: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 3,
    },
}

export const AllCompleted: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 4,
    },
}

export const Vertical: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 2,
        orientation: 'vertical',
    },
}

export const Small: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 1,
        size: 'sm',
    },
}

export const Large: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 1,
        size: 'lg',
    },
}

export const WithOptionalStep: Story = {
    args: {
        steps: [
            { label: 'Account', description: 'Create your account' },
            {
                label: 'Profile Picture',
                description: 'Upload a photo',
                optional: true,
            },
            { label: 'Preferences', description: 'Set your preferences' },
            { label: 'Done', description: 'Complete setup' },
        ],
        activeStep: 1,
    },
}

export const LabelsOnly: Story = {
    args: {
        steps: [
            { label: 'Cart' },
            { label: 'Shipping' },
            { label: 'Payment' },
            { label: 'Review' },
        ],
        activeStep: 2,
    },
}

export const Interactive: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 0,
    },
    render: () => {
        const [activeStep, setActiveStep] = useState(0)
        const steps = sampleSteps

        return (
            <div className="space-y-6">
                <Stepper steps={steps} activeStep={activeStep} />

                <div className="rounded border border-border p-4">
                    <h3 className="font-medium">
                        {activeStep < steps.length
                            ? `Step ${activeStep + 1}: ${steps[activeStep].label}`
                            : 'All steps completed!'}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {activeStep < steps.length
                            ? steps[activeStep].description
                            : 'You have finished the process.'}
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outlined"
                        onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                        disabled={activeStep === 0}
                    >
                        Back
                    </Button>
                    <Button
                        onClick={() =>
                            setActiveStep((s) => Math.min(steps.length, s + 1))
                        }
                        disabled={activeStep > steps.length - 1}
                    >
                        {activeStep === steps.length - 1 ? 'Finish' : 'Next'}
                    </Button>
                    {activeStep > steps.length - 1 && (
                        <Button
                            variant="ghost"
                            onClick={() => setActiveStep(0)}
                        >
                            Reset
                        </Button>
                    )}
                </div>
            </div>
        )
    },
}

export const VerticalInteractive: Story = {
    args: {
        steps: sampleSteps,
        activeStep: 0,
        orientation: 'vertical',
    },
    render: () => {
        const [activeStep, setActiveStep] = useState(0)
        const steps = [
            {
                label: 'Select campaign settings',
                description: 'Choose your campaign type and objective',
            },
            {
                label: 'Create an ad group',
                description: 'Define your target audience and budget',
            },
            {
                label: 'Create an ad',
                description: 'Upload your creative and write copy',
            },
            { label: 'Review', description: 'Review and launch your campaign' },
        ]

        return (
            <div className="flex gap-8">
                <Stepper
                    steps={steps}
                    activeStep={activeStep}
                    orientation="vertical"
                />

                <div className="flex-1">
                    <div className="rounded border border-border p-4">
                        <h3 className="font-medium">
                            {activeStep < steps.length
                                ? steps[activeStep].label
                                : 'Campaign Created!'}
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {activeStep < steps.length
                                ? steps[activeStep].description
                                : 'Your campaign has been successfully created and is ready to launch.'}
                        </p>
                    </div>

                    <div className="mt-4 flex gap-2">
                        <Button
                            variant="outlined"
                            size="sm"
                            onClick={() =>
                                setActiveStep((s) => Math.max(0, s - 1))
                            }
                            disabled={activeStep === 0}
                        >
                            Back
                        </Button>
                        <Button
                            size="sm"
                            onClick={() =>
                                setActiveStep((s) =>
                                    Math.min(steps.length, s + 1)
                                )
                            }
                            disabled={activeStep > steps.length - 1}
                        >
                            {activeStep === steps.length - 1
                                ? 'Launch'
                                : 'Continue'}
                        </Button>
                    </div>
                </div>
            </div>
        )
    },
}

export const ThreeSteps: Story = {
    args: {
        steps: [
            { label: 'Sign Up' },
            { label: 'Verify Email' },
            { label: 'Complete' },
        ],
        activeStep: 1,
        size: 'lg',
    },
}
