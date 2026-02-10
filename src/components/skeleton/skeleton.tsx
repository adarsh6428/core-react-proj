import type { HTMLAttributes } from 'react'

export type SkeletonVariant = 'text' | 'rectangular' | 'circular' | 'rounded'
export type SkeletonAnimation = 'pulse' | 'wave' | 'none'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    /** Shape of the skeleton placeholder */
    variant?: SkeletonVariant
    /** Width — CSS value or number (px) */
    width?: string | number
    /** Height — CSS value or number (px) */
    height?: string | number
    /** Animation style */
    animation?: SkeletonAnimation
    /** Render multiple text lines */
    lines?: number
}

const variantClasses: Record<SkeletonVariant, string> = {
    text: 'rounded-sm',
    rectangular: 'rounded-none',
    circular: 'rounded-full',
    rounded: 'rounded-md',
}

const defaultDimensions: Record<
    SkeletonVariant,
    { width?: string; height: string }
> = {
    text: { width: '100%', height: '1em' },
    rectangular: { width: '100%', height: '8rem' },
    circular: { height: '2.5rem' },
    rounded: { width: '100%', height: '8rem' },
}

function toCssValue(value: string | number): string {
    return typeof value === 'number' ? `${value}px` : value
}

function SkeletonLine({
    variant = 'text',
    width,
    height,
    animation = 'pulse',
    className = '',
    style,
    ...rest
}: Omit<SkeletonProps, 'lines'>) {
    const defaults = defaultDimensions[variant]

    const resolvedWidth = width
        ? toCssValue(width)
        : variant === 'circular'
          ? height
              ? toCssValue(height)
              : defaults.height
          : defaults.width

    const resolvedHeight = height ? toCssValue(height) : defaults.height

    const animationClass =
        animation === 'pulse'
            ? 'animate-pulse'
            : animation === 'wave'
              ? 'skeleton-wave'
              : ''

    const classes = [
        'bg-muted-foreground/12',
        variantClasses[variant],
        animationClass,
        'motion-reduce:animate-none',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div
            className={classes}
            style={{
                width: resolvedWidth,
                height: resolvedHeight,
                ...style,
            }}
            aria-hidden="true"
            {...rest}
        />
    )
}

export function Skeleton({
    variant = 'text',
    lines,
    className,
    ...rest
}: SkeletonProps) {
    if (lines && lines > 1 && variant === 'text') {
        return (
            <div
                className={`flex flex-col gap-2 ${className ?? ''}`}
                aria-hidden="true"
            >
                {Array.from({ length: lines }, (_, i) => (
                    <SkeletonLine
                        key={i}
                        variant="text"
                        {...rest}
                        // Last line is shorter for a natural look
                        width={i === lines - 1 ? '75%' : rest.width}
                    />
                ))}
            </div>
        )
    }

    return <SkeletonLine variant={variant} className={className} {...rest} />
}

Skeleton.displayName = 'Skeleton'
