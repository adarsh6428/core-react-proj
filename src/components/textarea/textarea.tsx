import {
    type TextareaHTMLAttributes,
    useCallback,
    useEffect,
    useRef,
} from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export const TEXTAREA_SIZES = ['sm', 'md', 'lg'] as const
export type TextareaSize = (typeof TEXTAREA_SIZES)[number]

export const TEXTAREA_VARIANTS = ['outlined', 'filled', 'contained'] as const
export type TextareaVariant = (typeof TEXTAREA_VARIANTS)[number]

export interface TextareaProps extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'size'
> {
    size?: TextareaSize

    variant?: TextareaVariant

    label?: string

    helperText?: string

    error?: string

    autoResize?: boolean

    maxRows?: number

    showCount?: boolean

    fullWidth?: boolean
}

const variantClasses: Record<TextareaVariant, string> = {
    outlined: 'border border-input-border bg-input-bg',
    filled: 'border-2 border-transparent bg-surface',
    contained: 'border-2 border-transparent bg-primary/10',
}

const variantFocusClasses: Record<TextareaVariant, string> = {
    outlined: 'focus-within:border-ring focus-within:bg-input-bg',
    filled: 'focus-within:border-ring focus-within:bg-surface',
    contained: 'focus-within:border-ring focus-within:bg-primary/15',
}

const variantHoverClasses: Record<TextareaVariant, string> = {
    outlined: 'hover:border-foreground/30',
    filled: 'hover:bg-surface-elevated',
    contained: 'hover:bg-primary/20',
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

export function Textarea({
    size = 'md',
    variant = 'outlined',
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
        undefined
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
        [onChange, setInternalValue, adjustHeight]
    )

    const textareaClasses = [
        'w-full flex-1 bg-transparent outline-none placeholder:text-muted-foreground',
        'disabled:cursor-not-allowed',
        autoResize ? 'overflow-hidden resize-none' : 'resize-y',
    ].join(' ')

    const containerClasses = [
        'flex flex-col rounded-md transition-colors duration-normal',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1',
        variantClasses[variant],
        variantFocusClasses[variant],
        hasError
            ? 'border-error focus-within:ring-error'
            : variantHoverClasses[variant],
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
                            maxLength && charCount > maxLength
                                ? 'text-error'
                                : ''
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
