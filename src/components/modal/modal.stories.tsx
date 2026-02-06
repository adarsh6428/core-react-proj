import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../button'

import { Modal } from './modal'

const meta = {
    title: 'Components/Modal',
    component: Modal,
    tags: ['autodocs'],
    argTypes: {
        size: {
            control: 'select',
            options: ['sm', 'md', 'lg', 'fullscreen'],
        },
        closeOnBackdropClick: { control: 'boolean' },
        closeOnEscape: { control: 'boolean' },
    },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

function ModalDemo({
    title,
    description,
    size,
    closeOnBackdropClick,
    closeOnEscape,
    children,
}: Partial<React.ComponentProps<typeof Modal>> & {
    children?: React.ReactNode
}) {
    const [open, setOpen] = useState(false)
    return (
        <>
            <Button onClick={() => setOpen(true)}>Open Modal</Button>
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={title}
                description={description}
                size={size}
                closeOnBackdropClick={closeOnBackdropClick}
                closeOnEscape={closeOnEscape}
            >
                {children ?? (
                    <p className="text-foreground">
                        This is the modal content. Press Escape or click the
                        backdrop to close.
                    </p>
                )}
            </Modal>
        </>
    )
}

export const Default: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => <ModalDemo title="Default Modal" />,
}

export const WithDescription: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <ModalDemo
            title="Confirm Action"
            description="This action cannot be undone."
        >
            <p className="text-foreground">
                Are you sure you want to proceed? This action is irreversible.
            </p>
        </ModalDemo>
    ),
}

export const Small: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
        size: 'sm',
    },
    render: () => (
        <ModalDemo title="Small Modal" size="sm">
            <p className="text-foreground">
                A compact modal for simple confirmations.
            </p>
        </ModalDemo>
    ),
}

export const Large: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
        size: 'lg',
    },
    render: () => (
        <ModalDemo title="Large Modal" size="lg">
            <p className="text-foreground">
                A larger modal for content-heavy dialogs.
            </p>
        </ModalDemo>
    ),
}

export const Fullscreen: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
        size: 'fullscreen',
    },
    render: () => (
        <ModalDemo title="Fullscreen Modal" size="fullscreen">
            <p className="text-foreground">
                This modal covers the entire screen.
            </p>
        </ModalDemo>
    ),
}

export const NoTitle: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <ModalDemo description="A modal without a visible title">
            <div className="pt-4">
                <p className="text-foreground">
                    This modal has no title header but still has a close button
                    and screen reader description.
                </p>
            </div>
        </ModalDemo>
    ),
}

export const NoBackdropClose: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
        closeOnBackdropClick: false,
    },
    render: () => (
        <ModalDemo title="Persistent Modal" closeOnBackdropClick={false}>
            <p className="text-foreground">
                Clicking the backdrop will NOT close this modal. Use the close
                button or Escape key.
            </p>
        </ModalDemo>
    ),
}

export const ScrollableContent: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <ModalDemo title="Scrollable Content">
            <div className="space-y-4">
                {Array.from({ length: 20 }, (_, i) => (
                    <p key={i} className="text-foreground">
                        Paragraph {i + 1}: Lorem ipsum dolor sit amet,
                        consectetur adipiscing elit. Sed do eiusmod tempor
                        incididunt ut labore et dolore magna aliqua.
                    </p>
                ))}
            </div>
        </ModalDemo>
    ),
}

export const WithFormContent: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <ModalDemo title="Edit Profile">
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                    <label
                        htmlFor="name"
                        className="block text-sm font-medium text-foreground"
                    >
                        Name
                    </label>
                    <input
                        id="name"
                        type="text"
                        className="mt-1 block w-full rounded-md border border-input-border bg-input-bg px-3 py-2 text-sm text-foreground focus:outline-2 focus:outline-ring"
                        placeholder="Enter your name"
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="outlined">Cancel</Button>
                    <Button type="submit">Save</Button>
                </div>
            </form>
        </ModalDemo>
    ),
}
