import type { Meta, StoryObj } from '@storybook/react-vite'

import { ReadMore } from './read-more'

const shortText = 'This is a short text that does not need truncation.'

const mediumText =
    'This is a medium-length text that will be truncated by default. Click "Read more" to see the full content. This component is useful for displaying lengthy descriptions or content that might clutter the interface.'

const longText =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.'

const meta = {
    title: 'Components/ReadMore',
    component: ReadMore,
    tags: ['autodocs'],
    args: {
        children: mediumText,
    },
    argTypes: {
        maxChars: { control: 'number' },
        readMoreText: { control: 'text' },
        readLessText: { control: 'text' },
        defaultExpanded: { control: 'boolean' },
    },
} satisfies Meta<typeof ReadMore>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        children: mediumText,
    },
}

export const ShortText: Story = {
    args: {
        children: shortText,
    },
}

export const LongText: Story = {
    args: {
        children: longText,
    },
}

export const CustomMaxChars: Story = {
    args: {
        children: longText,
        maxChars: 100,
    },
}

export const CustomButtonText: Story = {
    args: {
        children: mediumText,
        readMoreText: 'Show more',
        readLessText: 'Show less',
    },
}

export const DefaultExpanded: Story = {
    args: {
        children: longText,
        defaultExpanded: true,
    },
}

export const VeryShortMaxChars: Story = {
    args: {
        children: mediumText,
        maxChars: 50,
    },
}

export const InCard: Story = {
    render: (args) => (
        <div className="max-w-md p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="text-lg font-semibold mb-2">Article Title</h3>
            <ReadMore {...args} className="text-sm text-gray-600" />
        </div>
    ),
    args: {
        children: longText,
        maxChars: 120,
    },
}

export const MultipleInstances: Story = {
    render: () => (
        <div className="space-y-6 max-w-2xl">
            <div className="border-b pb-4">
                <h4 className="font-semibold mb-2">Product Description</h4>
                <ReadMore maxChars={100}>
                    This premium product offers exceptional quality and
                    durability. Manufactured with state-of-the-art technology
                    and premium materials, it ensures long-lasting performance
                    and reliability for all your needs.
                </ReadMore>
            </div>
            <div className="border-b pb-4">
                <h4 className="font-semibold mb-2">Customer Review</h4>
                <ReadMore maxChars={80}>
                    I absolutely love this product! It exceeded my expectations
                    in every way. The quality is outstanding and the customer
                    service was excellent. Highly recommend to anyone looking
                    for a reliable solution.
                </ReadMore>
            </div>
            <div className="border-b pb-4">
                <h4 className="font-semibold mb-2">Short Notice</h4>
                <ReadMore maxChars={150}>
                    This is a short notice that won't be truncated.
                </ReadMore>
            </div>
        </div>
    ),
}

export const WithCustomStyling: Story = {
    args: {
        children: mediumText,
        className:
            'text-base leading-relaxed text-gray-700 p-4 bg-gray-50 rounded',
        buttonClassName: 'font-bold uppercase text-xs',
    },
}
