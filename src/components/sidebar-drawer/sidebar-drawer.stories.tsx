import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Button } from '../button'

import { SidebarDrawer } from './sidebar-drawer'

const meta = {
    title: 'Components/SidebarDrawer',
    component: SidebarDrawer,
    tags: ['autodocs'],
    argTypes: {
        mode: {
            control: 'select',
            options: ['flexible', 'fullscreen'],
        },
        side: {
            control: 'select',
            options: ['left', 'right'],
        },
        closeOnBackdropClick: { control: 'boolean' },
        closeOnEscape: { control: 'boolean' },
    },
} satisfies Meta<typeof SidebarDrawer>

export default meta
type Story = StoryObj<typeof meta>

function DrawerDemo({
    title,
    mode,
    width,
    side,
    closeOnBackdropClick,
    closeOnEscape,
    children,
    buttonLabel = 'Open Drawer',
}: Partial<React.ComponentProps<typeof SidebarDrawer>> & {
    children?: React.ReactNode
    buttonLabel?: string
}) {
    const [open, setOpen] = useState(false)
    return (
        <>
            <Button onClick={() => setOpen(true)}>{buttonLabel}</Button>
            <SidebarDrawer
                open={open}
                onClose={() => setOpen(false)}
                title={title}
                mode={mode}
                width={width}
                side={side}
                closeOnBackdropClick={closeOnBackdropClick}
                closeOnEscape={closeOnEscape}
            >
                {children ?? (
                    <p className="text-foreground">
                        This is the drawer content. Press Escape or click the
                        backdrop to close.
                    </p>
                )}
            </SidebarDrawer>
        </>
    )
}

export const Default: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => <DrawerDemo title="Details" />,
}

export const CustomWidth: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo
            title="Wide Drawer"
            width="640px"
            buttonLabel="Open 640px Drawer"
        >
            <p className="text-foreground">
                This drawer is 640px wide. On smaller screens it automatically
                fills the viewport.
            </p>
        </DrawerDemo>
    ),
}

export const NarrowDrawer: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo
            title="Narrow Drawer"
            width="320px"
            buttonLabel="Open 320px Drawer"
        >
            <p className="text-foreground">
                A narrow 320px drawer for compact side panels.
            </p>
        </DrawerDemo>
    ),
}

export const Fullscreen: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo
            title="Fullscreen Drawer"
            mode="fullscreen"
            buttonLabel="Open Fullscreen"
        >
            <p className="text-foreground">
                This drawer covers the entire screen width.
            </p>
        </DrawerDemo>
    ),
}

export const LeftSide: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo
            title="Left Drawer"
            side="left"
            buttonLabel="Open Left Drawer"
        >
            <p className="text-foreground">
                This drawer slides in from the left side.
            </p>
        </DrawerDemo>
    ),
}

export const NoTitle: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo buttonLabel="Open (No Title)">
            <p className="text-foreground">
                This drawer has no title — just the close button in the header.
            </p>
        </DrawerDemo>
    ),
}

export const ScrollableContent: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo title="Scrollable Content">
            <div className="space-y-4">
                {Array.from({ length: 30 }, (_, i) => (
                    <p key={i} className="text-foreground">
                        Paragraph {i + 1}: Lorem ipsum dolor sit amet,
                        consectetur adipiscing elit. Sed do eiusmod tempor
                        incididunt ut labore et dolore magna aliqua.
                    </p>
                ))}
            </div>
        </DrawerDemo>
    ),
}

export const WithFormContent: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo title="Edit Profile">
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                    <label
                        htmlFor="drawer-name"
                        className="block text-sm font-medium text-foreground"
                    >
                        Name
                    </label>
                    <input
                        id="drawer-name"
                        type="text"
                        className="mt-1 block w-full rounded-md border border-input-border bg-input-bg px-3 py-2 text-sm text-foreground focus:outline-2 focus:outline-ring"
                        placeholder="Enter your name"
                    />
                </div>
                <div>
                    <label
                        htmlFor="drawer-email"
                        className="block text-sm font-medium text-foreground"
                    >
                        Email
                    </label>
                    <input
                        id="drawer-email"
                        type="email"
                        className="mt-1 block w-full rounded-md border border-input-border bg-input-bg px-3 py-2 text-sm text-foreground focus:outline-2 focus:outline-ring"
                        placeholder="Enter your email"
                    />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outlined">Cancel</Button>
                    <Button type="submit">Save</Button>
                </div>
            </form>
        </DrawerDemo>
    ),
}

export const PercentageWidth: Story = {
    args: {
        open: false,
        onClose: () => {},
        children: null,
    },
    render: () => (
        <DrawerDemo title="50% Width" width="50%" buttonLabel="Open 50% Drawer">
            <p className="text-foreground">
                This drawer takes up 50% of the viewport width. Resize the
                browser to see it respond.
            </p>
        </DrawerDemo>
    ),
}
