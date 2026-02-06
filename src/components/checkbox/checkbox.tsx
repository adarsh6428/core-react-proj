import {
    type InputHTMLAttributes,
    useCallback,
    useEffect,
    useRef,
} from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export const CHECKBOX_SIZES = ['sm', 'md', 'lg'] as const
export type CheckboxSize = (typeof CHECKBOX_SIZES)[number]

/**
 * Props for the Checkbox component
 * @extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>
 */
export interface CheckboxProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
    /** Size of the checkbox @default 'md' */
    size?: CheckboxSize
    /** Label text */
    label?: string
    /** Description text below the label */
    description?: string
    /** Visual indeterminate state (mixed/partial selection) @default false */
    indeterminate?: boolean
    /** Error message */
    error?: string
}

const sizeClasses: Record<CheckboxSize, string> = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
}

const iconSizeClasses: Record<CheckboxSize, string> = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
}

const labelSizeClasses: Record<CheckboxSize, string> = {
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base',
}

const descriptionSizeClasses: Record<CheckboxSize, string> = {
    sm: 'text-xs',
    md: 'text-xs',
    lg: 'text-sm',
}

function CheckIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

function MinusIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    )
}

/**
 * Checkbox - Flexible checkbox input with indeterminate state support
 *
 * @description
 * A fully accessible checkbox component supporting:
 * - Controlled and uncontrolled modes
 * - Indeterminate state for "select all" scenarios
 * - Label and description text
 * - Error states with validation messages
 * - Multiple sizes
 *
 * @example
 * Basic checkbox:
 * ```tsx
 * <Checkbox
 *   label="Accept terms and conditions"
 *   required
 * />
 * ```
 *
 * @example
 * With description:
 * ```tsx
 * <Checkbox
 *   label="Email notifications"
 *   description="Receive updates about your account"
 *   defaultChecked
 * />
 * ```
 *
 * @example
 * Indeterminate state (for "select all"):
 * ```tsx
 * <Checkbox
 *   label="Select all"
 *   indeterminate={someSelected && !allSelected}
 *   checked={allSelected}
 *   onChange={handleSelectAll}
 * />
 * ```
 *
 * @param {CheckboxProps} props - Component props
 * @returns {JSX.Element} Rendered checkbox with label
 *
 * @accessibility
 * - ARIA attributes for mixed/indeterminate state
 * - Keyboard navigable with focus indicators
 * - Screen reader support for labels and descriptions
 *
 * @dependencies
 * - useId hook for generating unique IDs
 * - useControllable hook for controlled/uncontrolled state
 *
 * @see Radio - For mutually exclusive selection
 * @see Toggle - For on/off switch style
 */
export function Checkbox({
    size = 'md',
    label,
    description,
    indeterminate = false,
    error,
    className = '',
    disabled,
    checked,
    defaultChecked,
    onChange,
    id: explicitId,
    ...rest
}: CheckboxProps) {
    const id = useId(explicitId, 'checkbox')
    const errorId = `${id}-error`
    const descriptionId = `${id}-description`

    const inputRef = useRef<HTMLInputElement>(null)

    const [isChecked, setIsChecked] = useControllable(
        checked,
        defaultChecked ?? false,
        undefined,
    )

    const hasError = Boolean(error)

    // Set indeterminate property via ref (not available as HTML attribute)
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.indeterminate = indeterminate
        }
    }, [indeterminate])

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setIsChecked(e.target.checked)
            onChange?.(e)
        },
        [onChange, setIsChecked],
    )

    const checkboxClasses = [
        'relative flex items-center justify-center rounded border-2',
        'transition-colors duration-fast',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        sizeClasses[size],
        isChecked || indeterminate
            ? 'bg-primary border-primary text-background'
            : 'bg-input-bg border-input-border',
        hasError ? 'border-error' : '',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
    ]
        .filter(Boolean)
        .join(' ')

    const wrapperClasses = [
        'inline-flex gap-3',
        label || description ? 'items-start' : 'items-center',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const ariaDescribedBy = [
        hasError ? errorId : null,
        description ? descriptionId : null,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className="flex flex-col gap-1.5">
            <label className={wrapperClasses}>
                <span className={checkboxClasses}>
                    <input
                        ref={inputRef}
                        type="checkbox"
                        id={id}
                        className="sr-only"
                        disabled={disabled}
                        checked={checked !== undefined ? checked : isChecked}
                        onChange={handleChange}
                        aria-invalid={hasError || undefined}
                        aria-describedby={ariaDescribedBy || undefined}
                        aria-checked={indeterminate ? 'mixed' : isChecked}
                        {...rest}
                    />
                    {indeterminate ? (
                        <MinusIcon className={iconSizeClasses[size]} />
                    ) : isChecked ? (
                        <CheckIcon className={iconSizeClasses[size]} />
                    ) : null}
                </span>

                {(label || description) && (
                    <span className="flex flex-col gap-0.5">
                        {label && (
                            <span
                                className={`text-foreground ${labelSizeClasses[size]} ${
                                    disabled ? 'opacity-50' : ''
                                }`}
                            >
                                {label}
                            </span>
                        )}
                        {description && (
                            <span
                                id={descriptionId}
                                className={`text-muted-foreground ${descriptionSizeClasses[size]} ${
                                    disabled ? 'opacity-50' : ''
                                }`}
                            >
                                {description}
                            </span>
                        )}
                    </span>
                )}
            </label>

            {error && (
                <p id={errorId} className="text-xs text-error">
                    {error}
                </p>
            )}
        </div>
    )
}
