import type { Meta, StoryObj } from '@storybook/react-vite'

import { Truncate, TRUNCATE_POSITIONS } from './truncate'

const shortText = 'This is a short text.'

const mediumText =
    'This is a medium-length text that can be truncated to demonstrate the component functionality.'

const longText =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

const veryLongText =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.'

const meta = {
    title: 'Components/Truncate',
    component: Truncate,
    tags: ['autodocs'],
    args: {
        children: longText,
    },
    argTypes: {
        lines: { control: 'number' },
        maxChars: { control: 'number' },
        position: { control: 'select', options: [...TRUNCATE_POSITIONS] },
        ellipsis: { control: 'text' },
        showTooltip: { control: 'boolean' },
    },
} satisfies Meta<typeof Truncate>

export default meta
type Story = StoryObj<typeof meta>

export const SingleLine: Story = {
    args: {
        children: longText,
        lines: 1,
    },
}

export const TwoLines: Story = {
    args: {
        children: longText,
        lines: 2,
    },
}

export const ThreeLines: Story = {
    args: {
        children: veryLongText,
        lines: 3,
    },
}

export const CharacterLimit: Story = {
    args: {
        children: mediumText,
        maxChars: 50,
    },
}

export const TruncateStart: Story = {
    args: {
        children:
            'user/documents/projects/my-project/src/components/button/button.tsx',
        maxChars: 40,
        position: 'start',
    },
}

export const TruncateMiddle: Story = {
    args: {
        children: 'very-long-file-name-that-needs-truncation-in-the-middle.tsx',
        maxChars: 30,
        position: 'middle',
    },
}

export const TruncateEnd: Story = {
    args: {
        children: mediumText,
        maxChars: 40,
        position: 'end',
    },
}

export const CustomEllipsis: Story = {
    args: {
        children: mediumText,
        maxChars: 50,
        ellipsis: ' [...]',
    },
}

export const WithTooltip: Story = {
    args: {
        children: longText,
        lines: 2,
        showTooltip: true,
    },
}

export const ShortText: Story = {
    args: {
        children: shortText,
        lines: 2,
    },
}

export const InTable: Story = {
    render: () => (
        <div className="w-full overflow-x-auto">
            <table className="min-w-full border">
                <thead>
                    <tr className="bg-gray-50">
                        <th className="px-4 py-2 text-left border">Name</th>
                        <th className="px-4 py-2 text-left border w-64">
                            Description
                        </th>
                        <th className="px-4 py-2 text-left border w-48">
                            Path
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="px-4 py-2 border">Component A</td>
                        <td className="px-4 py-2 border">
                            <Truncate lines={2}>{longText}</Truncate>
                        </td>
                        <td className="px-4 py-2 border">
                            <Truncate maxChars={30} position="middle">
                                /user/documents/projects/my-project/src/components/button.tsx
                            </Truncate>
                        </td>
                    </tr>
                    <tr>
                        <td className="px-4 py-2 border">Component B</td>
                        <td className="px-4 py-2 border">
                            <Truncate lines={2}>
                                This is a shorter description that may not need
                                truncation.
                            </Truncate>
                        </td>
                        <td className="px-4 py-2 border">
                            <Truncate maxChars={30} position="middle">
                                /src/index.tsx
                            </Truncate>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    ),
}

export const InCards: Story = {
    render: () => (
        <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-2">Card Title {i}</h3>
                    <Truncate lines={3} className="text-sm text-gray-600">
                        {veryLongText}
                    </Truncate>
                </div>
            ))}
        </div>
    ),
}

export const AllPositions: Story = {
    render: () => (
        <div className="space-y-4">
            {TRUNCATE_POSITIONS.map((position) => (
                <div key={position} className="border-b pb-4">
                    <h4 className="font-semibold mb-2 capitalize">
                        {position}
                    </h4>
                    <Truncate
                        maxChars={50}
                        position={position}
                        className="font-mono text-sm"
                    >
                        {mediumText}
                    </Truncate>
                </div>
            ))}
        </div>
    ),
}
