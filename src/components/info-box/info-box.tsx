import type { HTMLAttributes, ReactNode } from 'react'

export const INFO_BOX_VARIANTS = [
    'info',
    'success',
    'warning',
    'error',
] as const
export type InfoBoxVariant = (typeof INFO_BOX_VARIANTS)[number]

export interface InfoBoxProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'title'
> {
    /** Visual style variant */
    variant?: InfoBoxVariant
    /** Optional icon element */
    icon?: ReactNode
    /** Optional title text */
    title?: ReactNode
    /** Optional action element (e.g., button, link) */
    action?: ReactNode
}

const variantClasses: Record<InfoBoxVariant, string> = {
    info: 'bg-blue-50 border-blue-200 text-blue-900',
    success: 'bg-green-50 border-green-200 text-green-900',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
    error: 'bg-red-50 border-red-200 text-red-900',
}

const iconClasses: Record<InfoBoxVariant, string> = {
    info: 'text-blue-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
}

export function InfoBox({
    variant = 'info',
    icon,
    title,
    action,
    className = '',
    children,
    ...rest
}: InfoBoxProps) {
    const classes = [
        'rounded-md border p-4',
        variantClasses[variant],
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={classes} role="alert" {...rest}>
            <div className="flex gap-3">
                {icon && (
                    <div
                        className={`flex-shrink-0 [&>svg]:h-5 [&>svg]:w-5 ${iconClasses[variant]}`}
                    >
                        {icon}
                    </div>
                )}
                <div className="flex-1 space-y-1">
                    {title && (
                        <div className="font-semibold text-sm">{title}</div>
                    )}
                    {children && <div className="text-sm">{children}</div>}
                </div>
                {action && <div className="flex-shrink-0">{action}</div>}
            </div>
        </div>
    )
}
