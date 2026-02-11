import type { Meta, StoryObj } from '@storybook/react-vite'

import { ErrorBoundary } from './error-boundary'

function BombComponent({ message }: { message: string }): never {
    throw new Error(message)
}

const meta = {
    title: 'Components/ErrorBoundary',
    component: ErrorBoundary,
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
} satisfies Meta<typeof ErrorBoundary>

export default meta
type Story = StoryObj<typeof meta>

export const Triggered: Story = {
    args: {
        children: <BombComponent message="Something broke during rendering!" />,
    },
}
