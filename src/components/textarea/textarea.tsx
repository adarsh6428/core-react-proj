import {
    type TextareaHTMLAttributes,
    useCallback,
    useEffect,
    useRef,
} from 'react'

import { useId } from '@/hooks/use-id'
import { useControllable } from '@/hooks/use-controllable'

export const TEXTAREA_SIZES = ['sm', 'md', 'lg'] as const
export type TextareaSize = (typeof TEXTAREA_SIZES)[number]

/**
 * Props for the Textarea component
 * @extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>
 */
export interface TextareaProps
    extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
    /** Size of the textarea @default 'md' */
    size?: TextareaSize
    /** Label text (rendered as <label>) */
    label?: string
    /** Helper text below the textarea */
    helperText?: string
    /** Error message — when present, textarea enters error state */
    error?: string
    /** Enable auto-resize based on content @default false */
    autoResize?: boolean
    /** Max rows before scrolling (only with autoResize) */
    maxRows?: number
    /** Show character count @default false */
    showCount?: boolean
    /** Full width of parent @default false */
    fullWidth?: boolean
}

const sizeClasses: Record<TextareaSize, string> = {
    sm: 'text-sm px-2.5 py-1.5 min-h-[60px]',
    md: 'text-sm px-3 py-2 min-h-[80px]',
    lg: 'text-base px-4 py-3 min-h-[100px]',
}

const labelSizeClasses: Record<TextareaSize, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
}

// Approximate line height for calculating max height
const lineHeightMap: Record<TextareaSize, number> = {
    sm: 20,
    md: 20,
    lg: 24,
}

const paddingYMap: Record<TextareaSize, number> = {
    sm: 12, // py-1.5 = 6px * 2
    md: 16, // py-2 = 8px * 2
    lg: 24, // py-3 = 12px * 2
}

/**
 * Textarea - Multi-line text input with auto-resize and character counting
 *
 * @description
 * A feature-rich textarea component with:
 * - Auto-resize capability that expands as user types
 * - Character counting with max length validation
 * - Label, helper text, and error state support
 * - Responsive sizing with min-height constraints
 *
 * @example
 * Basic textarea:
 * ```tsx
 * <Textarea
 *   label="Description"
 *   placeholder="Enter description..."
 *   rows={4}
 * />
 * ```
 *
 * @example
 * Auto-resizing with max rows:
 * ```tsx
 * <Textarea
 *   label="Comments"
 *   autoResize
 *   maxRows={10}
 *   helperText="Max 10 rows"
 * />
 * ```
 *
 * @example
 * With character count and limit:
 * ```tsx
 * <Textarea
 *   label="Bio"
 *   maxLength={500}
 *   showCount
 *   helperText="Brief description"
 * />
 * ```
 *
 * @param {TextareaProps} props - Component props
 * @returns {JSX.Element} Rendered textarea with label and helper text
 *
 * @accessibility
 * - Labels linked to textarea via htmlFor
 * - ARIA attributes for error states and descriptions
 * - Character count visible to screen readers
 *
 * @dependencies
 * - useId hook for generating unique IDs
 * - useControllable hook for controlled/uncontrolled state
 *
 * @see TextField - For single-line text input
 */
export function Textarea({
    size = 'md',
    label,
    helperText,
    error,
    autoResize = false,
    maxRows,
    showCount = false,
    fullWidth = false,
    className = '',
    disabled,
    required,
    maxLength,
    id: explicitId,
    value,
    defaultValue,
    onChange,
    ...rest
}: TextareaProps) {
    const id = useId(explicitId, 'textarea')
    const helperId = `${id}-helper`
    const errorId = `${id}-error`

    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const [internalValue, setInternalValue] = useControllable(
        value as string | undefined,
        (defaultValue as string) ?? '',
        undefined,
    )

    const hasError = Boolean(error)
    const charCount = internalValue?.length ?? 0

    const adjustHeight = useCallback(() => {
        const textarea = textareaRef.current
        if (!textarea || !autoResize) return

        // Reset height to auto to get the correct scrollHeight
        textarea.style.height = 'auto'

        let newHeight = textarea.scrollHeight

        // Apply max rows limit
        if (maxRows) {
            const lineHeight = lineHeightMap[size]
            const paddingY = paddingYMap[size]
            const maxHeight = maxRows * lineHeight + paddingY
            newHeight = Math.min(newHeight, maxHeight)
        }

        textarea.style.height = `${newHeight}px`
    }, [autoResize, maxRows, size])

    // Adjust height on mount and when value changes
    useEffect(() => {
        adjustHeight()
    }, [internalValue, adjustHeight])

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setInternalValue(e.target.value)
            onChange?.(e)
            // Schedule height adjustment after state update
            requestAnimationFrame(adjustHeight)
        },
        [onChange, setInternalValue, adjustHeight],
    )

    const textareaClasses = [
        'w-full bg-transparent outline-none placeholder:text-muted-foreground',
        'disabled:cursor-not-allowed resize-none',
        autoResize ? 'overflow-hidden' : 'resize-y',
    ].join(' ')

    const containerClasses = [
        'flex flex-col rounded-md border bg-input-bg',
        'transition-colors duration-normal',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1',
        hasError
            ? 'border-error focus-within:ring-error'
            : 'border-input-border',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        sizeClasses[size],
    ]
        .filter(Boolean)
        .join(' ')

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
                    className={`font-medium text-foreground ${labelSizeClasses[size]}`}
                >
                    {label}
                    {required && (
                        <span className="text-error ml-0.5" aria-hidden="true">
                            *
                        </span>
                    )}
                </label>
            )}

            <div className={containerClasses}>
                <textarea
                    ref={textareaRef}
                    id={id}
                    className={textareaClasses}
                    disabled={disabled}
                    required={required}
                    maxLength={maxLength}
                    aria-invalid={hasError || undefined}
                    aria-describedby={
                        hasError ? errorId : helperText ? helperId : undefined
                    }
                    aria-required={required || undefined}
                    value={value !== undefined ? value : internalValue}
                    onChange={handleChange}
                    {...rest}
                />
            </div>

            <div className="flex justify-between gap-2">
                {(helperText || error) && (
                    <p
                        id={hasError ? errorId : helperId}
                        className={`text-xs ${hasError ? 'text-error' : 'text-muted-foreground'}`}
                    >
                        {error || helperText}
                    </p>
                )}

                {showCount && (
                    <p
                        className={`text-xs text-muted-foreground ml-auto ${
                            maxLength && charCount > maxLength ? 'text-error' : ''
                        }`}
                    >
                        {charCount}
                        {maxLength && `/${maxLength}`}
                    </p>
                )}
            </div>
        </div>
    )
}
