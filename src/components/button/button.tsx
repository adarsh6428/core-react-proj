import type { ButtonHTMLAttributes } from 'react'

export const BUTTON_VARIANTS = [
    'contained',
    'outlined',
    'ghost',
    'link',
] as const
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number]

export const BUTTON_SIZES = ['sm', 'md', 'lg'] as const
export type ButtonSize = (typeof BUTTON_SIZES)[number]

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant
    size?: ButtonSize
    fullWidth?: boolean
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

export function Button({
    variant = 'contained',
    size = 'md',
    fullWidth = false,
    className = '',
    disabled,
    children,
    ...rest
}: ButtonProps) {
    const isLink = variant === 'link'

    const classes = [
        'inline-flex items-center justify-center rounded-md border font-medium',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        isLink ? '' : sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <button className={classes} disabled={disabled} {...rest}>
            {children}
        </button>
    )
}
