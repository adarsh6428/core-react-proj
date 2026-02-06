import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '../button'

import { Toaster } from './toast'
import { toast } from './toast-store'

const meta = {
    title: 'Components/Toast',
    component: Toaster,
    tags: ['autodocs'],
    parameters: {
        layout: 'centered',
    },
    decorators: [
        (Story) => (
            <>
                <Story />
                <Toaster />
            </>
        ),
    ],
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {
    render: () => (
        <Button
            onClick={() =>
                toast.success('Profile saved', {
                    description: 'Your changes have been saved successfully.',
                })
            }
        >
            Show Success Toast
        </Button>
    ),
}

export const Error: Story = {
    render: () => (
        <Button
            variant="outlined"
            onClick={() =>
                toast.error('Something went wrong', {
                    description: 'Please try again later or contact support.',
                })
            }
        >
            Show Error Toast
        </Button>
    ),
}

export const Warning: Story = {
    render: () => (
        <Button
            variant="outlined"
            onClick={() =>
                toast.warning('Session expiring', {
                    description:
                        'Your session will expire in 5 minutes. Save your work.',
                })
            }
        >
            Show Warning Toast
        </Button>
    ),
}

export const Info: Story = {
    render: () => (
        <Button
            variant="outlined"
            onClick={() =>
                toast.info('New update available', {
                    description:
                        'Version 2.0 is ready. Refresh to get the latest features.',
                })
            }
        >
            Show Info Toast
        </Button>
    ),
}

export const MessageOnly: Story = {
    render: () => (
        <Button
            variant="outlined"
            onClick={() => toast.success('Changes saved!')}
        >
            Toast without description
        </Button>
    ),
}

export const CustomDuration: Story = {
    render: () => (
        <div className="flex gap-3">
            <Button
                variant="outlined"
                onClick={() => toast.info('Quick toast', { duration: 2000 })}
            >
                2s duration
            </Button>
            <Button
                variant="outlined"
                onClick={() => toast.info('Slow toast', { duration: 8000 })}
            >
                8s duration
            </Button>
            <Button
                variant="outlined"
                onClick={() =>
                    toast.info('Persistent toast', {
                        description: 'This toast will not auto-dismiss.',
                        duration: 0,
                    })
                }
            >
                No auto-dismiss
            </Button>
        </div>
    ),
}

export const AllVariants: Story = {
    render: () => (
        <div className="flex flex-wrap gap-3">
            <Button onClick={() => toast.success('Success message')}>
                Success
            </Button>
            <Button
                variant="outlined"
                onClick={() => toast.error('Error message')}
            >
                Error
            </Button>
            <Button
                variant="outlined"
                onClick={() => toast.warning('Warning message')}
            >
                Warning
            </Button>
            <Button
                variant="outlined"
                onClick={() => toast.info('Info message')}
            >
                Info
            </Button>
        </div>
    ),
}

export const StackingBehavior: Story = {
    render: () => {
        let counter = 0
        return (
            <div className="flex gap-3">
                <Button
                    onClick={() => {
                        counter++
                        const variants = [
                            'success',
                            'error',
                            'warning',
                            'info',
                        ] as const
                        const variant = variants[counter % variants.length]
                        toast[variant](`Toast #${counter}`, {
                            description: `This is toast number ${counter}`,
                        })
                    }}
                >
                    Add Toast
                </Button>
                <Button variant="outlined" onClick={() => toast.dismissAll()}>
                    Dismiss All
                </Button>
            </div>
        )
    },
}

export const ImperativeAPI: Story = {
    render: () => (
        <div className="space-y-4 max-w-md">
            <p className="text-sm text-muted-foreground">
                The toast API can be called from anywhere — no React context
                needed:
            </p>
            <pre className="rounded-md bg-foreground/5 p-3 text-xs">
                {`import { toast } from '@/components'

// Shorthand methods
toast.success('Saved!')
toast.error('Failed', { description: '...' })

// Manual dismiss
const id = toast.info('Loading...')
toast.dismiss(id)

// Clear all
toast.dismissAll()`}
            </pre>
            <Button
                onClick={() => {
                    const id = toast.info('Loading...', {
                        duration: 0,
                        description: 'This will be replaced in 2 seconds.',
                    })
                    setTimeout(() => {
                        toast.dismiss(id)
                        toast.success('Done!', {
                            description: 'The operation completed.',
                        })
                    }, 2000)
                }}
            >
                Try: Loading → Success
            </Button>
        </div>
    ),
}
