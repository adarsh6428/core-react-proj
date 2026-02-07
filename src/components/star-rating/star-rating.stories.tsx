import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { StarRating } from './star-rating'
import type { StarRatingIconProps } from './star-rating'

const meta = {
    title: 'Components/StarRating',
    component: StarRating,
    tags: ['autodocs'],
    argTypes: {
        size: { control: 'select', options: ['sm', 'md', 'lg'] },
        count: { control: 'number' },
        allowHalf: { control: 'boolean' },
        readOnly: { control: 'boolean' },
        disabled: { control: 'boolean' },
        label: { control: 'text' },
    },
    decorators: [
        (Story) => (
            <div className="p-6">
                <Story />
            </div>
        ),
    ],
} satisfies Meta<typeof StarRating>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        label: 'Rating',
    },
}

export const WithDefaultValue: Story = {
    args: {
        defaultValue: 3,
        label: 'Rating',
    },
}

export const HalfStars: Story = {
    args: {
        defaultValue: 3.5,
        allowHalf: true,
        label: 'Rating',
    },
}

export const ReadOnly: Story = {
    args: {
        value: 4,
        readOnly: true,
        label: 'Average rating',
    },
}

export const ReadOnlyHalf: Story = {
    args: {
        value: 3.5,
        readOnly: true,
        allowHalf: true,
        label: 'Average rating',
    },
}

export const Disabled: Story = {
    args: {
        defaultValue: 2,
        disabled: true,
        label: 'Rating',
    },
}

export const Small: Story = {
    args: {
        defaultValue: 3,
        size: 'sm',
        label: 'Small rating',
    },
}

export const Large: Story = {
    args: {
        defaultValue: 4,
        size: 'lg',
        label: 'Large rating',
    },
}

export const TenStars: Story = {
    args: {
        defaultValue: 7,
        count: 10,
        label: 'Rating out of 10',
    },
}

export const AllSizes: Story = {
    args: {},
    render: () => (
        <div className="flex flex-col gap-4">
            <StarRating size="sm" defaultValue={3} label="Small" />
            <StarRating size="md" defaultValue={3} label="Medium" />
            <StarRating size="lg" defaultValue={3} label="Large" />
        </div>
    ),
}

export const Controlled: Story = {
    args: {},
    render: () => {
        const [rating, setRating] = useState(0)

        return (
            <div className="space-y-4">
                <StarRating
                    value={rating}
                    onChange={setRating}
                    allowHalf
                    label="Product rating"
                />
                <p className="text-sm text-muted-foreground">
                    Rating: <code>{rating}</code> / 5
                </p>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setRating(0)}
                        className="rounded bg-muted-foreground/20 px-3 py-1.5 text-sm text-foreground hover:opacity-80"
                    >
                        Clear
                    </button>
                    <button
                        type="button"
                        onClick={() => setRating(5)}
                        className="rounded bg-primary px-3 py-1.5 text-sm text-background hover:opacity-90"
                    >
                        Set to 5
                    </button>
                </div>
            </div>
        )
    },
}

function HeartIcon({ filled, className }: StarRatingIconProps) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function ThumbIcon({ filled, className }: StarRatingIconProps) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path
                d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </svg>
    )
}

export const CustomIconHeart: Story = {
    args: {
        defaultValue: 3,
        icon: HeartIcon,
        label: 'Heart rating',
    },
}

export const CustomIconThumb: Story = {
    args: {
        defaultValue: 4,
        icon: ThumbIcon,
        label: 'Thumb rating',
    },
}

export const CustomIconEmoji: Story = {
    args: {
        defaultValue: 3,
        count: 5,
        label: 'Emoji rating',
    },
    render: (args) => (
        <StarRating
            {...args}
            icon={({ filled, className }) => (
                <span
                    className={[
                        className,
                        'inline-flex items-center justify-center',
                    ].join(' ')}
                >
                    {filled ? '🔥' : '💨'}
                </span>
            )}
        />
    ),
}

export const ProductReviewExample: Story = {
    args: {},
    render: () => {
        const [ratings, setRatings] = useState({
            quality: 0,
            value: 0,
            shipping: 0,
        })

        const updateRating = (key: keyof typeof ratings) => (value: number) => {
            setRatings((prev) => ({ ...prev, [key]: value }))
        }

        const average =
            Object.values(ratings).reduce((a, b) => a + b, 0) /
            Object.values(ratings).length

        return (
            <div className="w-80 rounded-lg border border-border p-4">
                <h3 className="mb-4 text-lg font-semibold text-foreground">
                    Write a Review
                </h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-foreground">Quality</span>
                        <StarRating
                            value={ratings.quality}
                            onChange={updateRating('quality')}
                            size="sm"
                            label="Quality rating"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-foreground">Value</span>
                        <StarRating
                            value={ratings.value}
                            onChange={updateRating('value')}
                            size="sm"
                            label="Value rating"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-foreground">
                            Shipping
                        </span>
                        <StarRating
                            value={ratings.shipping}
                            onChange={updateRating('shipping')}
                            size="sm"
                            label="Shipping rating"
                        />
                    </div>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                    <span className="text-sm font-medium text-foreground">
                        Overall:
                    </span>
                    <StarRating
                        value={Math.round(average * 2) / 2}
                        readOnly
                        allowHalf
                        size="sm"
                        label="Overall average rating"
                    />
                    <span className="text-sm text-muted-foreground">
                        ({average.toFixed(1)})
                    </span>
                </div>
            </div>
        )
    },
}
