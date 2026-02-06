import type { ButtonHTMLAttributes, ReactNode } from 'react'

/**
 * Available button visual variants
 * - 'contained': Solid background with primary color
 * - 'outlined': Transparent background with border
 * - 'ghost': Transparent background, no border, subtle hover
 * - 'link': Styled as underlined text link
 */
export const BUTTON_VARIANTS = [
    'contained',
    'outlined',
    'ghost',
    'link',
] as const
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number]

/**
 * Available button sizes
 * - 'sm': Small (32px height)
 * - 'md': Medium (40px height) - default
 * - 'lg': Large (48px height)
 */
export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const
export type ButtonSize = (typeof BUTTON_SIZES)[number]

/**
 * Props for the Button component
 * @extends ButtonHTMLAttributes<HTMLButtonElement>
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** Visual style variant of the button @default 'contained' */
    variant?: ButtonVariant
    /** Size of the button @default 'md' */
    size?: ButtonSize
    /** Whether button should take full width of parent @default false */
    fullWidth?: boolean
    /** Show loading spinner and disable interaction @default false */
    loading?: boolean
    /** Icon element placed before children */
    startIcon?: ReactNode
    /** Icon element placed after children */
    endIcon?: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
    contained:
        'bg-primary text-background border-transparent hover:opacity-90 active:opacity-80',
    outlined:
        'bg-transparent text-foreground border-border hover:bg-foreground/5 active:bg-foreground/10',
    ghost: 'bg-transparent text-foreground border-transparent hover:bg-foreground/5 active:bg-foreground/10',
    link: 'bg-transparent text-foreground border-transparent underline-offset-4 hover:underline p-0 h-auto',
}

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-sm gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-12 px-6 text-base gap-2.5',
}

const spinnerSizeClasses: Record<ButtonSize, string> = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
}

const iconSizeClasses: Record<ButtonSize, string> = {
    sm: '[&>svg]:h-3.5 [&>svg]:w-3.5',
    md: '[&>svg]:h-4 [&>svg]:w-4',
    lg: '[&>svg]:h-5 [&>svg]:w-5',
}

function Spinner({ className }: { className: string }) {
    return (
        <svg
            className={`animate-spin ${className}`}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
        </svg>
    )
}

/**
 * Button - Versatile button component with multiple variants and states
 *
 * @description
 * A fully accessible button component with support for different visual styles,
 * sizes, loading states, and icon placement. Follows WCAG 2.1 guidelines for
 * keyboard navigation and screen reader support.
 *
 * @example
 * Basic usage:
 * ```tsx
 * <Button onClick={handleClick}>Click me</Button>
 * ```
 *
 * @example
 * With variant and size:
 * ```tsx
 * <Button variant="outlined" size="lg">
 *   Large Outlined Button
 * </Button>
 * ```
 *
 * @example
 * With loading state:
 * ```tsx
 * <Button loading={isSubmitting} disabled={isSubmitting}>
 *   Submit
 * </Button>
 * ```
 *
 * @example
 * With icons:
 * ```tsx
 * <Button
 *   startIcon={<SaveIcon />}
 *   endIcon={<ArrowIcon />}
 * >
 *   Save and Continue
 * </Button>
 * ```
 *
 * @param {ButtonProps} props - Component props
 * @returns {JSX.Element} Rendered button element
 *
 * @accessibility
 * - Keyboard navigable with focus indicators
 * - aria-busy set during loading state
 * - Proper disabled state handling
 * - Focus visible outline for keyboard users
 */
export function Button({
    variant = 'contained',
    size = 'md',
    fullWidth = false,
    loading = false,
    startIcon,
    endIcon,
    className = '',
    disabled,
    children,
    ...rest
}: ButtonProps) {
    const isLink = variant === 'link'
    const isDisabled = disabled || loading

    const classes = [
        'inline-flex items-center justify-center rounded-md border font-medium',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        isLink ? '' : sizeClasses[size],
        iconSizeClasses[size],
        fullWidth ? 'w-full' : '',
        loading ? 'pointer-events-none' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const leadingElement = loading ? (
        <Spinner className={spinnerSizeClasses[size]} />
    ) : (
        startIcon
    )

    return (
        <button
            className={classes}
            disabled={isDisabled}
            aria-busy={loading || undefined}
            {...rest}
        >
            {leadingElement}
            {children}
            {!loading && endIcon}
        </button>
    )
}
