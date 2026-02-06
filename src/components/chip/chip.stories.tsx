import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Chip } from './chip'

// Sample icons
function CheckIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

function StarIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
    )
}

function UserIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
        >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    )
}

const meta = {
    title: 'Components/Chip',
    component: Chip,
    tags: ['autodocs'],
    argTypes: {
        variant: { control: 'select', options: ['filled', 'outlined', 'soft'] },
        color: {
            control: 'select',
            options: ['default', 'primary', 'success', 'warning', 'error'],
        },
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        selected: { control: 'boolean' },
        dismissible: { control: 'boolean' },
        disabled: { control: 'boolean' },
    },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        children: 'Chip',
    },
}

export const FilledVariants: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Chip variant="filled" color="default">
                Default
            </Chip>
            <Chip variant="filled" color="primary">
                Primary
            </Chip>
            <Chip variant="filled" color="success">
                Success
            </Chip>
            <Chip variant="filled" color="warning">
                Warning
            </Chip>
            <Chip variant="filled" color="error">
                Error
            </Chip>
        </div>
    ),
}

export const OutlinedVariants: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Chip variant="outlined" color="default">
                Default
            </Chip>
            <Chip variant="outlined" color="primary">
                Primary
            </Chip>
            <Chip variant="outlined" color="success">
                Success
            </Chip>
            <Chip variant="outlined" color="warning">
                Warning
            </Chip>
            <Chip variant="outlined" color="error">
                Error
            </Chip>
        </div>
    ),
}

export const SoftVariants: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Chip variant="soft" color="default">
                Default
            </Chip>
            <Chip variant="soft" color="primary">
                Primary
            </Chip>
            <Chip variant="soft" color="success">
                Success
            </Chip>
            <Chip variant="soft" color="warning">
                Warning
            </Chip>
            <Chip variant="soft" color="error">
                Error
            </Chip>
        </div>
    ),
}

export const Sizes: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex items-center gap-2">
            <Chip size="sm">Small</Chip>
            <Chip size="md">Medium</Chip>
            <Chip size="lg">Large</Chip>
        </div>
    ),
}

export const WithStartIcon: Story = {
    args: {
        children: 'Featured',
        startIcon: <StarIcon />,
        color: 'primary',
    },
}

export const WithEndIcon: Story = {
    args: {
        children: 'Verified',
        endIcon: <CheckIcon />,
        color: 'success',
    },
}

export const Dismissible: Story = {
    args: {
        children: 'Removable',
        dismissible: true,
        onDismiss: () => alert('Dismissed!'),
    },
}

export const Selected: Story = {
    args: {
        children: 'Selected',
        selected: true,
        color: 'primary',
    },
}

export const Disabled: Story = {
    args: {
        children: 'Disabled',
        disabled: true,
    },
}

export const Clickable: Story = {
    args: {
        children: 'Click me',
        onClick: () => alert('Clicked!'),
        color: 'primary',
        variant: 'soft',
    },
}

export const SelectableChips: Story = {
    args: {
        children: 'Chip',
    },
    render: () => {
        const [selected, setSelected] = useState<string[]>(['react'])

        const options = ['react', 'vue', 'angular', 'svelte']

        const toggleOption = (option: string) => {
            setSelected((prev) =>
                prev.includes(option)
                    ? prev.filter((o) => o !== option)
                    : [...prev, option]
            )
        }

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Select your favorite frameworks:
                </p>
                <div className="flex flex-wrap gap-2">
                    {options.map((option) => (
                        <Chip
                            key={option}
                            variant="outlined"
                            color="primary"
                            selected={selected.includes(option)}
                            onClick={() => toggleOption(option)}
                        >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                        </Chip>
                    ))}
                </div>
                <p className="text-sm text-muted-foreground">
                    Selected: {selected.join(', ') || 'None'}
                </p>
            </div>
        )
    },
}

export const DismissibleList: Story = {
    args: {
        children: 'Chip',
    },
    render: () => {
        const [tags, setTags] = useState([
            'JavaScript',
            'TypeScript',
            'React',
            'Tailwind',
            'Node.js',
        ])

        const removeTag = (tag: string) => {
            setTags((prev) => prev.filter((t) => t !== tag))
        }

        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Remove tags by clicking the X:
                </p>
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <Chip
                            key={tag}
                            variant="soft"
                            dismissible
                            onDismiss={() => removeTag(tag)}
                        >
                            {tag}
                        </Chip>
                    ))}
                    {tags.length === 0 && (
                        <span className="text-sm text-muted-foreground">
                            All tags removed
                        </span>
                    )}
                </div>
            </div>
        )
    },
}

export const StatusChips: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Chip variant="soft" color="success" startIcon={<CheckIcon />}>
                Completed
            </Chip>
            <Chip variant="soft" color="warning">
                In Progress
            </Chip>
            <Chip variant="soft" color="error">
                Failed
            </Chip>
            <Chip variant="soft" color="default">
                Draft
            </Chip>
        </div>
    ),
}

export const UserChips: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="flex flex-wrap gap-2">
            <Chip variant="outlined" startIcon={<UserIcon />}>
                John Doe
            </Chip>
            <Chip variant="outlined" startIcon={<UserIcon />}>
                Jane Smith
            </Chip>
            <Chip variant="outlined" startIcon={<UserIcon />} dismissible>
                Bob Johnson
            </Chip>
        </div>
    ),
}

export const AllVariantsAndColors: Story = {
    args: {
        children: 'Chip',
    },
    render: () => (
        <div className="space-y-6">
            <div>
                <h4 className="mb-2 text-sm font-medium">Filled</h4>
                <div className="flex flex-wrap gap-2">
                    <Chip variant="filled" color="default">
                        Default
                    </Chip>
                    <Chip variant="filled" color="primary">
                        Primary
                    </Chip>
                    <Chip variant="filled" color="success">
                        Success
                    </Chip>
                    <Chip variant="filled" color="warning">
                        Warning
                    </Chip>
                    <Chip variant="filled" color="error">
                        Error
                    </Chip>
                </div>
            </div>
            <div>
                <h4 className="mb-2 text-sm font-medium">Outlined</h4>
                <div className="flex flex-wrap gap-2">
                    <Chip variant="outlined" color="default">
                        Default
                    </Chip>
                    <Chip variant="outlined" color="primary">
                        Primary
                    </Chip>
                    <Chip variant="outlined" color="success">
                        Success
                    </Chip>
                    <Chip variant="outlined" color="warning">
                        Warning
                    </Chip>
                    <Chip variant="outlined" color="error">
                        Error
                    </Chip>
                </div>
            </div>
            <div>
                <h4 className="mb-2 text-sm font-medium">Soft</h4>
                <div className="flex flex-wrap gap-2">
                    <Chip variant="soft" color="default">
                        Default
                    </Chip>
                    <Chip variant="soft" color="primary">
                        Primary
                    </Chip>
                    <Chip variant="soft" color="success">
                        Success
                    </Chip>
                    <Chip variant="soft" color="warning">
                        Warning
                    </Chip>
                    <Chip variant="soft" color="error">
                        Error
                    </Chip>
                </div>
            </div>
        </div>
    ),
}
