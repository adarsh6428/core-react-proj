import type { ReactNode } from 'react'

import { useId } from '@/hooks/use-id'

export const FORM_CONTROL_SIZES = ['sm', 'md', 'lg'] as const
export type FormControlSize = (typeof FORM_CONTROL_SIZES)[number]

export interface FormControlProps {
    /** Label text displayed above the input */
    label?: string

    /** Helper text displayed below the input */
    helperText?: string

    /** Error message — overrides helperText when present */
    error?: string

    /** Show required asterisk on label */
    required?: boolean

    /** Disabled state (dims the label) */
    disabled?: boolean

    /** Size affects label text size */
    size?: FormControlSize

    /** Full width of parent */
    fullWidth?: boolean

    /**
     * Base ID for aria associations.
     * Auto-generated if not provided.
     * Use the same ID on the child input for `htmlFor` label association.
     *
     * Derived IDs:
     * - `${id}-label` on the `<label>` element
     * - `${id}-error` on the error `<p>` element
     * - `${id}-helper` on the helper `<p>` element
     */
    id?: string

    /** Additional CSS classes */
    className?: string

    /** The form input element */
    children: ReactNode
}

const labelSizeClasses: Record<FormControlSize, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
}

export function FormControl({
    label,
    helperText,
    error,
    required,
    disabled,
    size = 'md',
    fullWidth = false,
    id: explicitId,
    className = '',
    children,
}: FormControlProps) {
    const id = useId(explicitId, 'form-control')
    const labelId = `${id}-label`
    const errorId = `${id}-error`
    const helperId = `${id}-helper`

    const hasError = Boolean(error)

    const wrapperClasses = [
        'flex flex-col gap-1.5',
        fullWidth ? 'w-full' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={wrapperClasses}>
            {label && (
                <label
                    htmlFor={id}
                    id={labelId}
                    className={[
                        'font-medium text-foreground',
                        labelSizeClasses[size],
                        disabled ? 'opacity-50' : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    {label}
                    {required && (
                        <span className="text-error ml-0.5" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}

            {children}

            {(helperText || error) && (
                <p
                    id={hasError ? errorId : helperId}
                    className={`text-xs ${hasError ? 'text-error' : 'text-muted-foreground'}`}
                >
                    {error || helperText}
                </p>
            )}
        </div>
    )
}
