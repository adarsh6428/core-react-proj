import { useCallback, useRef } from 'react'

import { useId } from '@/hooks/use-id'
import { useControllable } from '@/hooks/use-controllable'

export const RADIO_SIZES = ['sm', 'md', 'lg'] as const
export type RadioSize = (typeof RADIO_SIZES)[number]

export const RADIO_ORIENTATIONS = ['horizontal', 'vertical'] as const
export type RadioOrientation = (typeof RADIO_ORIENTATIONS)[number]

/**
 * Individual radio option configuration
 */
export interface RadioOption {
    /** Unique value for this option */
    value: string
    /** Display label for this option */
    label: string
    /** Optional description text */
    description?: string
    /** Whether this specific option is disabled */
    disabled?: boolean
}

/**
 * Props for the Radio component
 */
export interface RadioProps {
    /** Array of radio options to display */
    options: RadioOption[]
    /** Controlled selected value */
    value?: string
    /** Default value for uncontrolled mode */
    defaultValue?: string
    /** Change handler - receives selected value */
    onChange?: (value: string) => void
    /** Group label */
    label?: string
    /** Name attribute for the radio group (auto-generated if not provided) */
    name?: string
    /** Layout orientation @default 'vertical' */
    orientation?: RadioOrientation
    /** Size of the radio buttons @default 'md' */
    size?: RadioSize
    /** Error message */
    error?: string
    /** Disable all options @default false */
    disabled?: boolean
    /** Required field @default false */
    required?: boolean
    /** Class name for the wrapper */
    className?: string
}

const sizeClasses: Record<RadioSize, string> = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
}

const dotSizeClasses: Record<RadioSize, string> = {
    sm: 'h-1.5 w-1.5',
    md: 'h-2 w-2',
    lg: 'h-2.5 w-2.5',
}

const labelSizeClasses: Record<RadioSize, string> = {
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base',
}

const descriptionSizeClasses: Record<RadioSize, string> = {
    sm: 'text-xs',
    md: 'text-xs',
    lg: 'text-sm',
}

const groupLabelSizeClasses: Record<RadioSize, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
}

/**
 * Radio - Radio button group for mutually exclusive selections
 *
 * @description
 * A fully accessible radio group component with:
 * - Horizontal or vertical layout
 * - Keyboard navigation (Arrow keys, Home, End)
 * - Individual option descriptions
 * - Per-option or group-level disable states
 * - ARIA radiogroup semantics
 *
 * @example
 * Basic radio group:
 * ```tsx
 * <Radio
 *   label="Notification preference"
 *   options={[
 *     { value: 'email', label: 'Email' },
 *     { value: 'sms', label: 'SMS' },
 *     { value: 'none', label: 'None' }
 *   ]}
 *   defaultValue="email"
 * />
 * ```
 *
 * @example
 * With descriptions:
 * ```tsx
 * <Radio
 *   label="Plan selection"
 *   options={[
 *     { value: 'free', label: 'Free', description: 'Basic features' },
 *     { value: 'pro', label: 'Pro', description: 'All features + support' }
 *   ]}
 *   onChange={handlePlanChange}
 * />
 * ```
 *
 * @example
 * Horizontal layout:
 * ```tsx
 * <Radio
 *   orientation="horizontal"
 *   options={[
 *     { value: 'yes', label: 'Yes' },
 *     { value: 'no', label: 'No' }
 *   ]}
 * />
 * ```
 *
 * @param {RadioProps} props - Component props
 * @returns {JSX.Element} Rendered radio group
 *
 * @accessibility
 * - ARIA radiogroup role with proper labels
 * - Arrow key navigation (Up/Down for vertical, Left/Right for horizontal)
 * - Home/End keys for first/last options
 * - Focus management between options
 * - Screen reader support for descriptions
 *
 * @dependencies
 * - useId hook for generating unique IDs
 * - useControllable hook for controlled/uncontrolled state
 *
 * @see Checkbox - For multi-select options
 */
export function Radio({
    options,
    value,
    defaultValue,
    onChange,
    label,
    name,
    orientation = 'vertical',
    size = 'md',
    error,
    disabled = false,
    required = false,
    className = '',
}: RadioProps) {
    const groupId = useId(undefined, 'radio-group')
    const generatedName = useId(name, 'radio')
    const errorId = `${groupId}-error`
    const labelId = `${groupId}-label`

    const optionRefs = useRef<(HTMLInputElement | null)[]>([])

    const [selectedValue, setSelectedValue] = useControllable(
        value,
        defaultValue ?? '',
        onChange,
    )

    const hasError = Boolean(error)

    const handleChange = useCallback(
        (optionValue: string) => {
            setSelectedValue(optionValue)
        },
        [setSelectedValue],
    )

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>, currentIndex: number) => {
            const enabledIndices = options
                .map((opt, idx) => ({ idx, disabled: opt.disabled || disabled }))
                .filter((item) => !item.disabled)
                .map((item) => item.idx)

            if (enabledIndices.length === 0) return

            const currentEnabledIndex = enabledIndices.indexOf(currentIndex)
            let nextIndex: number | null = null

            const isVertical = orientation === 'vertical'
            const prevKey = isVertical ? 'ArrowUp' : 'ArrowLeft'
            const nextKey = isVertical ? 'ArrowDown' : 'ArrowRight'

            switch (e.key) {
                case prevKey:
                    e.preventDefault()
                    nextIndex =
                        enabledIndices[
                            (currentEnabledIndex - 1 + enabledIndices.length) %
                                enabledIndices.length
                        ]
                    break
                case nextKey:
                    e.preventDefault()
                    nextIndex =
                        enabledIndices[
                            (currentEnabledIndex + 1) % enabledIndices.length
                        ]
                    break
                case 'Home':
                    e.preventDefault()
                    nextIndex = enabledIndices[0]
                    break
                case 'End':
                    e.preventDefault()
                    nextIndex = enabledIndices[enabledIndices.length - 1]
                    break
            }

            if (nextIndex !== null) {
                const nextOption = options[nextIndex]
                setSelectedValue(nextOption.value)
                optionRefs.current[nextIndex]?.focus()
            }
        },
        [options, orientation, disabled, setSelectedValue],
    )

    const wrapperClasses = ['flex flex-col gap-2', className]
        .filter(Boolean)
        .join(' ')

    const optionsClasses = [
        'flex gap-3',
        orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
    ].join(' ')

    return (
        <div
            className={wrapperClasses}
            role="radiogroup"
            aria-labelledby={label ? labelId : undefined}
            aria-describedby={hasError ? errorId : undefined}
            aria-required={required || undefined}
        >
            {label && (
                <span
                    id={labelId}
                    className={`font-medium text-foreground ${groupLabelSizeClasses[size]}`}
                >
                    {label}
                    {required && (
                        <span className="text-error ml-0.5" aria-hidden="true">
                            *
                        </span>
                    )}
                </span>
            )}

            <div className={optionsClasses}>
                {options.map((option, index) => {
                    const optionId = `${groupId}-${option.value}`
                    const descriptionId = `${optionId}-description`
                    const isSelected = selectedValue === option.value
                    const isDisabled = disabled || option.disabled

                    const radioClasses = [
                        'relative flex items-center justify-center rounded-full border-2',
                        'transition-colors duration-fast',
                        sizeClasses[size],
                        isSelected
                            ? 'bg-primary border-primary'
                            : 'bg-input-bg border-input-border',
                        hasError && !isSelected ? 'border-error' : '',
                        isDisabled
                            ? 'opacity-50 cursor-not-allowed'
                            : 'cursor-pointer',
                    ]
                        .filter(Boolean)
                        .join(' ')

                    const dotClasses = [
                        'rounded-full bg-background',
                        'transition-transform duration-fast',
                        dotSizeClasses[size],
                        isSelected ? 'scale-100' : 'scale-0',
                    ].join(' ')

                    return (
                        <label
                            key={option.value}
                            className={`inline-flex gap-3 ${
                                option.description ? 'items-start' : 'items-center'
                            } ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                            <span className={radioClasses}>
                                <input
                                    ref={(el) => {
                                        optionRefs.current[index] = el
                                    }}
                                    type="radio"
                                    id={optionId}
                                    name={generatedName}
                                    value={option.value}
                                    checked={isSelected}
                                    disabled={isDisabled}
                                    onChange={() => handleChange(option.value)}
                                    onKeyDown={(e) => handleKeyDown(e, index)}
                                    className="sr-only"
                                    aria-describedby={
                                        option.description ? descriptionId : undefined
                                    }
                                />
                                <span className={dotClasses} />
                            </span>

                            <span className="flex flex-col gap-0.5">
                                <span
                                    className={`text-foreground ${labelSizeClasses[size]} ${
                                        isDisabled ? 'opacity-50' : ''
                                    }`}
                                >
                                    {option.label}
                                </span>
                                {option.description && (
                                    <span
                                        id={descriptionId}
                                        className={`text-muted-foreground ${descriptionSizeClasses[size]} ${
                                            isDisabled ? 'opacity-50' : ''
                                        }`}
                                    >
                                        {option.description}
                                    </span>
                                )}
                            </span>
                        </label>
                    )
                })}
            </div>

            {error && (
                <p id={errorId} className="text-xs text-error">
                    {error}
                </p>
            )}
        </div>
    )
}
