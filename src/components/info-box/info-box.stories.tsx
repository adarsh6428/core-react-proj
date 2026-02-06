import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from '../button'

import { InfoBox, INFO_BOX_VARIANTS } from './info-box'

// Simple inline SVG icons for stories
function InfoIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
        </svg>
    )
}

function CheckCircleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M9 12l2 2 4-4" />
        </svg>
    )
}

function AlertTriangleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <path d="M12 9v4M12 17h.01" />
        </svg>
    )
}

function XCircleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M15 9l-6 6M9 9l6 6" />
        </svg>
    )
}

const meta = {
    title: 'Components/InfoBox',
    component: InfoBox,
    tags: ['autodocs'],
    args: {
        children: 'This is an informational message.',
    },
    argTypes: {
        variant: { control: 'select', options: [...INFO_BOX_VARIANTS] },
        title: { control: 'text' },
        icon: { table: { disable: true } },
        action: { table: { disable: true } },
    },
} satisfies Meta<typeof InfoBox>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {
    args: {
        variant: 'info',
        icon: <InfoIcon />,
        title: 'Information',
        children:
            'This is an informational message to help you understand something.',
    },
}

export const Success: Story = {
    args: {
        variant: 'success',
        icon: <CheckCircleIcon />,
        title: 'Success',
        children: 'Your changes have been saved successfully.',
    },
}

export const Warning: Story = {
    args: {
        variant: 'warning',
        icon: <AlertTriangleIcon />,
        title: 'Warning',
        children: 'Please review the following information before proceeding.',
    },
}

export const Error: Story = {
    args: {
        variant: 'error',
        icon: <XCircleIcon />,
        title: 'Error',
        children: 'An error occurred while processing your request.',
    },
}

export const WithoutIcon: Story = {
    args: {
        variant: 'info',
        title: 'No Icon',
        children: 'This info box does not have an icon.',
    },
}

export const WithoutTitle: Story = {
    args: {
        variant: 'info',
        icon: <InfoIcon />,
        children: 'This info box only has content without a title.',
    },
}

export const WithAction: Story = {
    args: {
        variant: 'warning',
        icon: <AlertTriangleIcon />,
        title: 'Action Required',
        children:
            'Your subscription will expire soon. Renew now to continue using the service.',
        action: (
            <Button size="sm" variant="outlined">
                Renew
            </Button>
        ),
    },
}

export const LongContent: Story = {
    args: {
        variant: 'info',
        icon: <InfoIcon />,
        title: 'Terms and Conditions',
        children:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    },
}

export const AllVariants: Story = {
    render: () => (
        <div className="space-y-4">
            {INFO_BOX_VARIANTS.map((variant) => (
                <InfoBox
                    key={variant}
                    variant={variant}
                    icon={
                        variant === 'success' ? (
                            <CheckCircleIcon />
                        ) : variant === 'warning' ? (
                            <AlertTriangleIcon />
                        ) : variant === 'error' ? (
                            <XCircleIcon />
                        ) : (
                            <InfoIcon />
                        )
                    }
                    title={variant.charAt(0).toUpperCase() + variant.slice(1)}
                >
                    This is a {variant} message variant.
                </InfoBox>
            ))}
        </div>
    ),
}

export const Minimal: Story = {
    args: {
        children: 'Just a simple message without any extras.',
    },
}
