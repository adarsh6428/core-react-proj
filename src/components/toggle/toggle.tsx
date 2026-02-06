import { useCallback, useRef } from 'react'
import type { InputHTMLAttributes } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

/**
 * Props for the Toggle component
 * @extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'onChange'>
 */
export interface ToggleProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'onChange'> {
    /** Controlled checked state */
    checked?: boolean
    /** Default checked state for uncontrolled usage @default false */
    defaultChecked?: boolean
    /** Callback when checked state changes - receives boolean */
    onChange?: (checked: boolean) => void
    /** Label text */
    label?: string
    /** Description text below the label */
    description?: string
    /** Size of the toggle @default 'md' */
    size?: 'sm' | 'md' | 'lg'
    /** Error message */
    error?: string
}

const sizeClasses = {
    sm: {
        track: 'h-5 w-9',
        thumb: 'h-4 w-4',
        translate: 'translate-x-4',
        label: 'text-sm',
        description: 'text-xs',
    },
    md: {
        track: 'h-6 w-11',
        thumb: 'h-5 w-5',
        translate: 'translate-x-5',
        label: 'text-sm',
        description: 'text-xs',
    },
    lg: {
        track: 'h-7 w-14',
        thumb: 'h-6 w-6',
        translate: 'translate-x-7',
        label: 'text-base',
        description: 'text-sm',
    },
} as const

/**
 * Toggle - iOS-style toggle switch for binary on/off states
 *
 * @description
 * A switch component styled like iOS toggles, providing:
 * - Smooth animated transitions
 * - Keyboard support (Space/Enter)
 * - ARIA switch role for screen readers
 * - Label and description support
 * - Multiple sizes with responsive thumb movement
 *
 * Use Toggle for settings and preferences that take effect immediately.
 * Use Checkbox for form selections that require explicit submission.
 *
 * @example
 * Basic toggle:
 * ```tsx
 * <Toggle
 *   label="Enable notifications"
 *   defaultChecked
 * />
 * ```
 *
 * @example
 * With description:
 * ```tsx
 * <Toggle
 *   label="Dark mode"
 *   description="Use dark color scheme"
 *   checked={isDarkMode}
 *   onChange={setIsDarkMode}
 * />
 * ```
 *
 * @example
 * Controlled with state:
 * ```tsx
 * <Toggle
 *   label="Auto-save"
 *   description="Save changes automatically"
 *   checked={autoSave}
 *   onChange={(checked) => setAutoSave(checked)}
 * />
 * ```
 *
 * @param {ToggleProps} props - Component props
 * @returns {JSX.Element} Rendered toggle switch
 *
 * @accessibility
 * - ARIA switch role with aria-checked
 * - Keyboard navigable (Space/Enter to toggle)
 * - Focus visible indicators
 * - Labels properly associated
 * - Hidden checkbox for form compatibility
 *
 * @dependencies
 * - useId hook for generating unique IDs
 * - useControllable hook for controlled/uncontrolled state
 *
 * @see Checkbox - For form selections requiring submission
 */
export function Toggle({
    checked,
    defaultChecked = false,
    onChange,
    label,
    description,
    size = 'md',
    error,
    disabled,
    id,
    className = '',
    ...rest
}: ToggleProps) {
    const inputRef = useRef<HTMLInputElement>(null)
    const toggleId = useId(id, 'toggle')
    const descriptionId = useId(undefined, 'toggle-desc')

    const [isChecked, setIsChecked] = useControllable(
        checked,
        defaultChecked,
        onChange,
    )

    const handleChange = useCallback(() => {
        if (disabled) return
        setIsChecked(!isChecked)
    }, [disabled, isChecked, setIsChecked])

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent) => {
            if (event.key === ' ' || event.key === 'Enter') {
                event.preventDefault()
                handleChange()
            }
        },
        [handleChange],
    )

    const sizes = sizeClasses[size]

    const trackClasses = [
        'relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-normal',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        sizes.track,
        isChecked ? 'bg-primary' : 'bg-muted-foreground/30',
        disabled ? 'cursor-not-allowed opacity-50' : '',
        error ? 'ring-2 ring-error' : '',
    ].join(' ')

    const thumbClasses = [
        'pointer-events-none inline-block rounded-full bg-background shadow-sm ring-0 transition-transform duration-normal',
        sizes.thumb,
        isChecked ? sizes.translate : 'translate-x-0',
    ].join(' ')

    const containerClasses = ['flex items-start gap-3', className]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={containerClasses}>
            {/* Hidden input for form compatibility */}
            <input
                ref={inputRef}
                type="checkbox"
                id={toggleId}
                checked={isChecked}
                onChange={handleChange}
                disabled={disabled}
                aria-describedby={description ? descriptionId : undefined}
                aria-invalid={error ? true : undefined}
                className="sr-only"
                {...rest}
            />

            {/* Toggle track and thumb */}
            <button
                type="button"
                role="switch"
                aria-checked={isChecked}
                aria-labelledby={label ? `${toggleId}-label` : undefined}
                aria-describedby={description ? descriptionId : undefined}
                aria-invalid={error ? true : undefined}
                disabled={disabled}
                onClick={handleChange}
                onKeyDown={handleKeyDown}
                className={trackClasses}
            >
                <span className={thumbClasses} />
            </button>

            {/* Label and description */}
            {(label || description || error) && (
                <div className="flex flex-col">
                    {label && (
                        <label
                            id={`${toggleId}-label`}
                            htmlFor={toggleId}
                            className={[
                                'font-medium text-foreground',
                                sizes.label,
                                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                            ].join(' ')}
                        >
                            {label}
                        </label>
                    )}
                    {description && (
                        <span
                            id={descriptionId}
                            className={[sizes.description, 'text-muted-foreground'].join(' ')}
                        >
                            {description}
                        </span>
                    )}
                    {error && (
                        <span className="mt-1 text-xs text-error">{error}</span>
                    )}
                </div>
            )}
        </div>
    )
}
