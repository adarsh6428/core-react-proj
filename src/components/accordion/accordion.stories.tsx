import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { Accordion } from './accordion'

const sampleItems = [
    {
        value: 'item-1',
        trigger: 'What is this component library?',
        content:
            'A custom-built React component library using Tailwind CSS 4, with full accessibility support and theming.',
    },
    {
        value: 'item-2',
        trigger: 'How does theming work?',
        content:
            'Components consume CSS custom properties defined in OKLch color space. Light and dark themes are supported via a .dark class on the document root.',
    },
    {
        value: 'item-3',
        trigger: 'Is it accessible?',
        content:
            'Yes. Every component meets WCAG 2.2 AA standards with full keyboard navigation, ARIA attributes, and screen reader support.',
    },
]

const meta = {
    title: 'Components/Accordion',
    component: Accordion,
    tags: ['autodocs'],
    argTypes: {
        type: { control: 'select', options: ['single', 'multiple'] },
    },
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
    args: {
        type: 'single',
        defaultValue: 'item-1',
        items: sampleItems,
    },
}

export const Multiple: Story = {
    args: {
        type: 'multiple',
        defaultValue: ['item-1', 'item-3'],
        items: sampleItems,
    },
}

export const AllCollapsed: Story = {
    args: {
        type: 'single',
        items: sampleItems,
    },
}

export const WithDisabledItem: Story = {
    args: {
        type: 'single',
        items: [
            ...sampleItems,
            {
                value: 'item-4',
                trigger: 'Disabled section',
                content: 'This content should not be visible.',
                disabled: true,
            },
        ],
    },
}

export const Controlled: Story = {
    args: {
        items: sampleItems,
    },
    render: () => {
        const [value, setValue] = useState<string | string[]>('item-2')
        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Current value: <code>{JSON.stringify(value)}</code>
                </p>
                <Accordion
                    type="single"
                    value={value}
                    onChange={setValue}
                    items={sampleItems}
                />
            </div>
        )
    },
}

export const ControlledMultiple: Story = {
    args: {
        items: sampleItems,
        type: 'multiple',
    },
    render: () => {
        const [value, setValue] = useState<string | string[]>([
            'item-1',
            'item-3',
        ])
        return (
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Open panels: <code>{JSON.stringify(value)}</code>
                </p>
                <Accordion
                    type="multiple"
                    value={value}
                    onChange={setValue}
                    items={sampleItems}
                />
            </div>
        )
    },
}

export const RichContent: Story = {
    args: {
        type: 'single',
        defaultValue: 'rich-1',
        items: [
            {
                value: 'rich-1',
                trigger: 'Getting Started',
                content: (
                    <div className="space-y-2">
                        <p>Follow these steps to get started:</p>
                        <ol className="list-decimal space-y-1 pl-4">
                            <li>Install the dependencies</li>
                            <li>Import the component</li>
                            <li>Add it to your JSX</li>
                        </ol>
                    </div>
                ),
            },
            {
                value: 'rich-2',
                trigger: 'Configuration',
                content: (
                    <div className="space-y-2">
                        <p>
                            Configure the component by passing props or
                            overriding CSS custom properties.
                        </p>
                        <code className="block rounded bg-foreground/5 p-2 text-xs">
                            {'<Accordion type="multiple" />'}
                        </code>
                    </div>
                ),
            },
        ],
    },
}
