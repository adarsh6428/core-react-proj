import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export type StarRatingSize = 'sm' | 'md' | 'lg'

export interface StarRatingIconProps {
    filled: boolean
    halfFilled: boolean
    className: string
}

export interface StarRatingProps {
    /** Current rating value */
    value?: number
    /** Initial value for uncontrolled mode */
    defaultValue?: number
    /** Called when rating changes */
    onChange?: (value: number) => void
    /** Number of stars to display (default: 5) */
    count?: number
    /** Allow half-star increments (default: false) */
    allowHalf?: boolean
    /** Custom icon render function. Receives filled/halfFilled state and size className. */
    icon?: (props: StarRatingIconProps) => ReactNode
    /** Size variant */
    size?: StarRatingSize
    /** Read-only display mode — shows rating without interaction */
    readOnly?: boolean
    /** Disabled state — grayed out, no interaction */
    disabled?: boolean
    /** Accessible label for the rating group */
    label?: string
    /** Additional CSS classes */
    className?: string
}

const sizeClasses = {
    sm: { star: 'h-4 w-4', gap: 'gap-0.5' },
    md: { star: 'h-5 w-5', gap: 'gap-1' },
    lg: { star: 'h-7 w-7', gap: 'gap-1.5' },
} as const

function StarIcon({
    filled,
    halfFilled,
    className,
}: {
    filled: boolean
    halfFilled: boolean
    className: string
}) {
    const id = useId(undefined, 'star-clip')

    if (halfFilled) {
        return (
            <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
                <defs>
                    <clipPath id={id}>
                        <rect x="0" y="0" width="12" height="24" />
                    </clipPath>
                </defs>
                {/* Filled left half */}
                <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill="currentColor"
                    clipPath={`url(#${id})`}
                />
                {/* Outlined full star */}
                <path
                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
            </svg>
        )
    }

    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export function StarRating({
    value,
    defaultValue = 0,
    onChange,
    count = 5,
    allowHalf = false,
    icon,
    size = 'md',
    readOnly = false,
    disabled = false,
    label,
    className = '',
}: StarRatingProps) {
    const groupId = useId(undefined, 'star-rating')
    const [rating, setRating] = useControllable(value, defaultValue, onChange)
    const [hoverValue, setHoverValue] = useState<number | null>(null)

    const displayValue = hoverValue ?? rating
    const interactive = !readOnly && !disabled
    const sizes = sizeClasses[size]

    const findStarFromEvent = useCallback(
        (event: React.MouseEvent) => {
            const target = (event.target as HTMLElement).closest<HTMLElement>(
                '[data-star-index]'
            )
            if (!target) return null

            const starIndex = Number(target.dataset.starIndex)
            if (!allowHalf) return starIndex + 1

            const rect = target.getBoundingClientRect()
            const x = event.clientX - rect.left
            const isLeftHalf = x < rect.width / 2
            return isLeftHalf ? starIndex + 0.5 : starIndex + 1
        },
        [allowHalf]
    )

    const handleClick = useCallback(
        (event: React.MouseEvent) => {
            if (!interactive) return
            const newValue = findStarFromEvent(event)
            if (newValue === null) return
            // Click same value again to clear
            setRating(newValue === rating ? 0 : newValue)
        },
        [interactive, findStarFromEvent, rating, setRating]
    )

    const handleMouseMove = useCallback(
        (event: React.MouseEvent) => {
            if (!interactive) return
            const starValue = findStarFromEvent(event)
            if (starValue !== null) setHoverValue(starValue)
        },
        [interactive, findStarFromEvent]
    )

    const handleMouseLeave = useCallback(() => {
        if (!interactive) return
        setHoverValue(null)
    }, [interactive])

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent) => {
            if (!interactive) return

            const step = allowHalf ? 0.5 : 1
            let newValue = rating

            switch (event.key) {
                case 'ArrowRight':
                case 'ArrowUp':
                    event.preventDefault()
                    newValue = Math.min(rating + step, count)
                    break
                case 'ArrowLeft':
                case 'ArrowDown':
                    event.preventDefault()
                    newValue = Math.max(rating - step, 0)
                    break
                case 'Home':
                    event.preventDefault()
                    newValue = 0
                    break
                case 'End':
                    event.preventDefault()
                    newValue = count
                    break
                default:
                    return
            }

            setRating(newValue)
        },
        [interactive, allowHalf, rating, count, setRating]
    )

    const containerClasses = [
        'inline-flex items-center',
        sizes.gap,
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        interactive ? 'cursor-pointer' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const starColorClass = (starValue: number) => {
        if (starValue <= displayValue) return 'text-warning'
        if (allowHalf && starValue - 0.5 === displayValue) return 'text-warning'
        return readOnly || disabled
            ? 'text-muted-foreground/30'
            : 'text-muted-foreground/40 hover:text-warning/60'
    }

    return (
        <div
            role="slider"
            aria-label={label ?? 'Rating'}
            aria-valuemin={0}
            aria-valuemax={count}
            aria-valuenow={rating}
            aria-valuetext={`${rating} out of ${count} stars`}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            tabIndex={interactive ? 0 : undefined}
            id={groupId}
            className={containerClasses}
            onClick={handleClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onKeyDown={handleKeyDown}
        >
            {Array.from({ length: count }, (_, i) => {
                const starNumber = i + 1
                const isFilled = displayValue >= starNumber
                const isHalfFilled =
                    allowHalf && !isFilled && displayValue >= starNumber - 0.5

                return (
                    <span
                        key={i}
                        data-star-index={i}
                        className={[
                            'inline-flex transition-colors duration-fast',
                            starColorClass(starNumber),
                            interactive ? 'cursor-pointer' : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                    >
                        {icon ? (
                            icon({
                                filled: isFilled,
                                halfFilled: isHalfFilled,
                                className: sizes.star,
                            })
                        ) : (
                            <StarIcon
                                filled={isFilled}
                                halfFilled={isHalfFilled}
                                className={sizes.star}
                            />
                        )}
                    </span>
                )
            })}
        </div>
    )
}
