import { useCallback, useRef } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export const RADIO_SIZES = ['sm', 'md', 'lg'] as const
export type RadioSize = (typeof RADIO_SIZES)[number]

export const RADIO_ORIENTATIONS = ['horizontal', 'vertical'] as const
export type RadioOrientation = (typeof RADIO_ORIENTATIONS)[number]

export const RADIO_VARIANTS = ['default', 'card'] as const
export type RadioVariant = (typeof RADIO_VARIANTS)[number]

export interface RadioOption {
    value: string

    label: string

    description?: string

    disabled?: boolean
}

export interface RadioProps {
    options: RadioOption[]

    value?: string

    defaultValue?: string

    onChange?: (value: string) => void

    label?: string

    name?: string

    orientation?: RadioOrientation

    size?: RadioSize

    variant?: RadioVariant

    error?: string

    disabled?: boolean

    required?: boolean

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

const cardVariantClasses: Record<RadioSize, string> = {
    sm: 'p-3 gap-3',
    md: 'p-4 gap-4',
    lg: 'p-5 gap-5',
}

const cardSelectedClasses = {
    default: 'bg-primary/5 border-primary shadow-sm',
    hover: 'hover:bg-primary/10 hover:border-primary/80 hover:shadow-md',
    focus: 'focus-within:bg-primary/10 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
}

const cardUnselectedClasses = {
    default: 'bg-surface border-border hover:bg-surface-elevated',
    hover: 'hover:border-foreground/20',
    focus: 'focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-ring/20',
}

export function Radio({
    options,
    value,
    defaultValue,
    onChange,
    label,
    name,
    orientation = 'vertical',
    size = 'md',
    variant = 'default',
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
        onChange
    )

    const hasError = Boolean(error)

    const handleChange = useCallback(
        (optionValue: string) => {
            setSelectedValue(optionValue)
        },
        [setSelectedValue]
    )

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>, currentIndex: number) => {
            const enabledIndices = options
                .map((opt, idx) => ({
                    idx,
                    disabled: opt.disabled || disabled,
                }))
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
        [options, orientation, disabled, setSelectedValue]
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

                    if (variant === 'card') {
                        const cardClasses = [
                            'relative flex rounded-lg border-2 transition-all duration-normal cursor-pointer',
                            cardVariantClasses[size],
                            isSelected
                                ? `${cardSelectedClasses.default} ${cardSelectedClasses.hover} ${cardSelectedClasses.focus}`
                                : `${cardUnselectedClasses.default} ${cardUnselectedClasses.hover} ${cardUnselectedClasses.focus}`,
                            isDisabled ? 'opacity-50 cursor-not-allowed' : '',
                            orientation === 'vertical'
                                ? 'flex-col'
                                : 'flex-row items-center',
                        ]
                            .filter(Boolean)
                            .join(' ')

                        return (
                            <label
                                key={option.value}
                                className={cardClasses}
                                aria-label={option.label}
                            >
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
                                        option.description
                                            ? descriptionId
                                            : undefined
                                    }
                                />
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`
                                        relative flex items-center justify-center rounded-full border-2
                                        transition-colors duration-fast
                                        ${sizeClasses[size]}
                                        ${
                                            isSelected
                                                ? 'bg-primary border-primary'
                                                : 'bg-input-bg border-input-border'
                                        }
                                        ${hasError && !isSelected ? 'border-error' : ''}
                                    `}
                                    >
                                        <span
                                            className={`
                                            rounded-full bg-background
                                            transition-transform duration-fast
                                            ${dotSizeClasses[size]}
                                            ${isSelected ? 'scale-100' : 'scale-0'}
                                        `}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-0.5 flex-1">
                                        <span
                                            className={`text-foreground font-medium ${labelSizeClasses[size]} ${
                                                isDisabled ? 'opacity-50' : ''
                                            }`}
                                        >
                                            {option.label}
                                        </span>
                                        {option.description && (
                                            <span
                                                id={descriptionId}
                                                className={`text-muted-foreground ${descriptionSizeClasses[size]} ${
                                                    isDisabled
                                                        ? 'opacity-50'
                                                        : ''
                                                }`}
                                            >
                                                {option.description}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </label>
                        )
                    }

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
                                option.description
                                    ? 'items-start'
                                    : 'items-center'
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
                                        option.description
                                            ? descriptionId
                                            : undefined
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
