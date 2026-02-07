import {
    type InputHTMLAttributes,
    type ReactNode,
    useState,
    useCallback,
} from 'react'

import { useId } from '@/hooks/use-id'

export const TEXT_FIELD_TYPES = [
    'text',
    'number',
    'amount',
    'email',
    'phone',
    'password',
] as const
export type TextFieldType = (typeof TEXT_FIELD_TYPES)[number]

export const TEXT_FIELD_SIZES = ['sm', 'md', 'lg'] as const
export type TextFieldSize = (typeof TEXT_FIELD_SIZES)[number]

export const TEXT_FIELD_VARIANTS = ['outlined', 'filled', 'contained'] as const
export type TextFieldVariant = (typeof TEXT_FIELD_VARIANTS)[number]

export interface TextFieldProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size'
> {
    fieldType?: TextFieldType

    size?: TextFieldSize

    variant?: TextFieldVariant

    label?: string

    helperText?: string

    error?: string

    startAdornment?: ReactNode

    endAdornment?: ReactNode

    fullWidth?: boolean
}

const variantClasses: Record<TextFieldVariant, string> = {
    outlined: 'border border-input-border bg-input-bg',
    filled: 'border-2 border-transparent bg-surface',
    contained: 'border-2 border-transparent bg-primary/10',
}

const variantFocusClasses: Record<TextFieldVariant, string> = {
    outlined: 'focus-within:border-ring focus-within:bg-input-bg',
    filled: 'focus-within:border-ring focus-within:bg-surface',
    contained: 'focus-within:border-ring focus-within:bg-primary/15',
}

const variantHoverClasses: Record<TextFieldVariant, string> = {
    outlined: 'hover:border-foreground/30',
    filled: 'hover:bg-surface-elevated',
    contained: 'hover:bg-primary/20',
}

const sizeClasses: Record<TextFieldSize, string> = {
    sm: 'h-8 text-sm px-2.5',
    md: 'h-10 text-sm px-3',
    lg: 'h-12 text-base px-4',
}

const labelSizeClasses: Record<TextFieldSize, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
}

const iconSizeClasses: Record<TextFieldSize, string> = {
    sm: '[&>svg]:h-3.5 [&>svg]:w-3.5',
    md: '[&>svg]:h-4 [&>svg]:w-4',
    lg: '[&>svg]:h-5 [&>svg]:w-5',
}

function EyeIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}

function EyeOffIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    )
}

function getInputTypeAndMode(fieldType: TextFieldType, showPassword: boolean) {
    switch (fieldType) {
        case 'number':
            return { type: 'text', inputMode: 'numeric' as const }
        case 'amount':
            return { type: 'text', inputMode: 'decimal' as const }
        case 'email':
            return { type: 'email', inputMode: undefined }
        case 'phone':
            return { type: 'tel', inputMode: 'tel' as const }
        case 'password':
            return {
                type: showPassword ? 'text' : 'password',
                inputMode: undefined,
            }
        default:
            return { type: 'text', inputMode: undefined }
    }
}

function filterNumericInput(value: string): string {
    return value.replace(/[^0-9.-]/g, '')
}

function formatAmount(value: string, locale = 'en-US'): string {
    const numericValue = value.replace(/[^0-9.-]/g, '')
    if (!numericValue || numericValue === '-') return numericValue

    const num = parseFloat(numericValue)
    if (isNaN(num)) return numericValue

    return new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(num)
}

function parseAmount(value: string): string {
    return value.replace(/[^0-9.-]/g, '')
}

export function TextField({
    fieldType = 'text',
    size = 'md',
    variant = 'outlined',
    label,
    helperText,
    error,
    startAdornment,
    endAdornment,
    fullWidth = false,
    className = '',
    disabled,
    required,
    id: explicitId,
    value,
    defaultValue,
    onChange,
    onBlur,
    onFocus,
    ...rest
}: TextFieldProps) {
    const id = useId(explicitId, 'text-field')
    const helperId = `${id}-helper`
    const errorId = `${id}-error`

    const [showPassword, setShowPassword] = useState(false)
    const [displayValue, setDisplayValue] = useState(
        defaultValue?.toString() ?? ''
    )

    const { type, inputMode } = getInputTypeAndMode(fieldType, showPassword)

    const hasError = Boolean(error)
    const isPassword = fieldType === 'password'
    const isAmount = fieldType === 'amount'
    const isNumber = fieldType === 'number'

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            let newValue = e.target.value

            if (isNumber) {
                newValue = filterNumericInput(newValue)
                e.target.value = newValue
            } else if (isAmount) {
                newValue = parseAmount(newValue)
                e.target.value = newValue
            }

            setDisplayValue(newValue)
            onChange?.(e)
        },
        [onChange, isNumber, isAmount]
    )

    const handleBlur = useCallback(
        (e: React.FocusEvent<HTMLInputElement>) => {
            if (isAmount && e.target.value) {
                const formatted = formatAmount(e.target.value)
                setDisplayValue(formatted)
            }
            onBlur?.(e)
        },
        [onBlur, isAmount]
    )

    const handleFocus = useCallback(
        (e: React.FocusEvent<HTMLInputElement>) => {
            if (isAmount && e.target.value) {
                const parsed = parseAmount(e.target.value)
                setDisplayValue(parsed)
            }
            onFocus?.(e)
        },
        [onFocus, isAmount]
    )

    const togglePasswordVisibility = useCallback(() => {
        setShowPassword((prev) => !prev)
    }, [])

    const inputClasses = [
        'w-full bg-transparent outline-none placeholder:text-muted-foreground',
        'disabled:cursor-not-allowed',
    ].join(' ')

    const containerClasses = [
        'flex items-center gap-2 rounded-md transition-colors duration-normal',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1',
        variantClasses[variant],
        variantFocusClasses[variant],
        hasError
            ? 'border-error focus-within:ring-error'
            : variantHoverClasses[variant],
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        sizeClasses[size],
        iconSizeClasses[size],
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

    // Determine the actual endAdornment (password toggle or custom)
    const actualEndAdornment = isPassword ? (
        <button
            type="button"
            onClick={togglePasswordVisibility}
            className="text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            tabIndex={-1}
        >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
        </button>
    ) : (
        endAdornment
    )

    // Use controlled value if provided, otherwise use display value for amount formatting
    const inputValue =
        value !== undefined ? value : isAmount ? displayValue : undefined
    const inputDefaultValue = value !== undefined ? undefined : defaultValue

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
                {startAdornment && (
                    <span className="text-muted-foreground shrink-0">
                        {startAdornment}
                    </span>
                )}

                <input
                    id={id}
                    type={type}
                    inputMode={inputMode}
                    className={inputClasses}
                    disabled={disabled}
                    required={required}
                    aria-invalid={hasError || undefined}
                    aria-describedby={
                        hasError ? errorId : helperText ? helperId : undefined
                    }
                    aria-required={required || undefined}
                    value={inputValue}
                    defaultValue={inputDefaultValue}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    onFocus={handleFocus}
                    {...rest}
                />

                {actualEndAdornment && (
                    <span className="text-muted-foreground shrink-0">
                        {actualEndAdornment}
                    </span>
                )}
            </div>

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
