import { useCallback } from 'react'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

export interface ChipProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'color'
> {
    /** Chip content */
    children: ReactNode
    /** Visual variant */
    variant?: 'filled' | 'outlined' | 'soft'
    /** Color scheme */
    color?: 'default' | 'primary' | 'success' | 'warning' | 'error'
    /** Size of the chip */
    size?: 'sm' | 'md' | 'lg'
    /** Icon to display before the label */
    startIcon?: ReactNode
    /** Icon to display after the label */
    endIcon?: ReactNode
    /** Whether the chip is selected (for selectable chips) */
    selected?: boolean
    /** Whether the chip can be dismissed */
    dismissible?: boolean
    /** Callback when dismiss button is clicked */
    onDismiss?: () => void
}

const sizeClasses = {
    sm: {
        chip: 'h-6 px-2 text-xs gap-1',
        icon: 'h-3 w-3',
        dismiss: 'h-3.5 w-3.5 -mr-0.5',
    },
    md: {
        chip: 'h-7 px-2.5 text-sm gap-1.5',
        icon: 'h-4 w-4',
        dismiss: 'h-4 w-4 -mr-0.5',
    },
    lg: {
        chip: 'h-8 px-3 text-sm gap-2',
        icon: 'h-5 w-5',
        dismiss: 'h-4.5 w-4.5 -mr-1',
    },
} as const

const variantColorClasses = {
    filled: {
        default:
            'bg-muted-foreground/20 text-foreground hover:bg-muted-foreground/30',
        primary: 'bg-primary text-background hover:bg-primary/90',
        success: 'bg-success text-success-foreground hover:bg-success/90',
        warning: 'bg-warning text-warning-foreground hover:bg-warning/90',
        error: 'bg-error text-error-foreground hover:bg-error/90',
    },
    outlined: {
        default: 'border border-border text-foreground hover:bg-foreground/5',
        primary: 'border border-primary text-primary hover:bg-primary/10',
        success: 'border border-success text-success hover:bg-success/10',
        warning: 'border border-warning text-warning hover:bg-warning/10',
        error: 'border border-error text-error hover:bg-error/10',
    },
    soft: {
        default:
            'bg-muted-foreground/10 text-foreground hover:bg-muted-foreground/20',
        primary: 'bg-primary/10 text-primary hover:bg-primary/20',
        success: 'bg-success/10 text-success hover:bg-success/20',
        warning: 'bg-warning/10 text-warning hover:bg-warning/20',
        error: 'bg-error/10 text-error hover:bg-error/20',
    },
} as const

const selectedClasses = {
    filled: {
        default:
            'ring-2 ring-foreground/20 ring-offset-1 ring-offset-background',
        primary: 'ring-2 ring-primary ring-offset-1 ring-offset-background',
        success: 'ring-2 ring-success ring-offset-1 ring-offset-background',
        warning: 'ring-2 ring-warning ring-offset-1 ring-offset-background',
        error: 'ring-2 ring-error ring-offset-1 ring-offset-background',
    },
    outlined: {
        default: 'bg-foreground/5 border-foreground/30',
        primary: 'bg-primary/10 border-primary',
        success: 'bg-success/10 border-success',
        warning: 'bg-warning/10 border-warning',
        error: 'bg-error/10 border-error',
    },
    soft: {
        default: 'bg-muted-foreground/20 ring-1 ring-muted-foreground/30',
        primary: 'bg-primary/20 ring-1 ring-primary/50',
        success: 'bg-success/20 ring-1 ring-success/50',
        warning: 'bg-warning/20 ring-1 ring-warning/50',
        error: 'bg-error/20 ring-1 ring-error/50',
    },
} as const

function DismissIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    )
}

export function Chip({
    children,
    variant = 'filled',
    color = 'default',
    size = 'md',
    startIcon,
    endIcon,
    selected,
    dismissible,
    onDismiss,
    disabled,
    onClick,
    className = '',
    ...rest
}: ChipProps) {
    const sizes = sizeClasses[size]
    const isInteractive = onClick || dismissible

    const handleDismiss = useCallback(
        (event: React.MouseEvent) => {
            event.stopPropagation()
            onDismiss?.()
        },
        [onDismiss]
    )

    const chipClasses = [
        'inline-flex items-center justify-center rounded-full font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        sizes.chip,
        variantColorClasses[variant][color],
        selected ? selectedClasses[variant][color] : '',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        isInteractive && !disabled ? 'cursor-pointer' : '',
        !isInteractive ? 'cursor-default' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const content = (
        <>
            {startIcon && (
                <span className={`shrink-0 [&>svg]:${sizes.icon}`}>
                    {startIcon}
                </span>
            )}
            <span className="truncate">{children}</span>
            {endIcon && !dismissible && (
                <span className={`shrink-0 [&>svg]:${sizes.icon}`}>
                    {endIcon}
                </span>
            )}
            {dismissible && (
                <button
                    type="button"
                    onClick={handleDismiss}
                    disabled={disabled}
                    className={[
                        'shrink-0 rounded-full p-0.5 transition-colors',
                        'hover:bg-current/20 focus-visible:outline-none',
                        disabled ? 'cursor-not-allowed' : '',
                    ].join(' ')}
                    aria-label="Remove"
                >
                    <DismissIcon className={sizes.dismiss} />
                </button>
            )}
        </>
    )

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                disabled={disabled}
                className={chipClasses}
                aria-pressed={selected}
                {...rest}
            >
                {content}
            </button>
        )
    }

    return (
        <span
            className={chipClasses}
            role={selected !== undefined ? 'option' : undefined}
            aria-selected={selected}
        >
            {content}
        </span>
    )
}
