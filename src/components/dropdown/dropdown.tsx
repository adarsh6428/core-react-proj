import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useControllable } from '@/hooks/use-controllable'
import { useFloating } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'

/**
 * Individual dropdown option configuration
 */
export interface DropdownOption {
    /** Unique value for this option */
    value: string
    /** Display label for this option */
    label: string
    /** Whether this option is disabled */
    disabled?: boolean
}

/**
 * Props for the Dropdown component
 */
export interface DropdownProps {
    /** Array of selectable options */
    options: DropdownOption[]
    /** Controlled selected value */
    value?: string
    /** Default value for uncontrolled mode @default '' */
    defaultValue?: string
    /** Change handler - receives selected value */
    onChange?: (value: string) => void
    /** Placeholder text @default 'Select...' */
    placeholder?: string
    /** Label text */
    label?: string
    /** Helper text below the dropdown */
    helperText?: string
    /** Error message */
    error?: string
    /** Size of the dropdown @default 'md' */
    size?: 'sm' | 'md' | 'lg'
    /** Disable the component @default false */
    disabled?: boolean
    /** Full width of parent @default false */
    fullWidth?: boolean
    /** Additional CSS classes */
    className?: string
}

const triggerSizeClasses: Record<string, string> = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-3 text-sm',
    lg: 'h-12 px-4 text-base',
}

const optionSizeClasses: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base',
}

/**
 * Dropdown - Select component with floating options menu
 *
 * @description
 * A fully accessible dropdown/select component with:
 * - Keyboard navigation (Arrow keys, Enter, Space, Home, End, Escape)
 * - Type-ahead search (type characters to jump to matching options)
 * - Floating dropdown menu with automatic positioning
 * - Click outside to close
 * - ARIA combobox pattern
 * - Disabled options support
 *
 * @example
 * Basic dropdown:
 * ```tsx
 * <Dropdown
 *   label="Select country"
 *   options={[
 *     { value: 'us', label: 'United States' },
 *     { value: 'uk', label: 'United Kingdom' },
 *     { value: 'ca', label: 'Canada' }
 *   ]}
 *   onChange={(value) => console.log(value)}
 * />
 * ```
 *
 * @example
 * With disabled options:
 * ```tsx
 * <Dropdown
 *   options={[
 *     { value: 'free', label: 'Free Plan' },
 *     { value: 'pro', label: 'Pro Plan', disabled: true },
 *     { value: 'enterprise', label: 'Enterprise Plan' }
 *   ]}
 * />
 * ```
 *
 * @param {DropdownProps} props - Component props
 * @returns {JSX.Element} Rendered dropdown
 *
 * @accessibility
 * - ARIA combobox role with listbox pattern
 * - Arrow key navigation
 * - Type-ahead search (500ms timeout)
 * - aria-activedescendant for highlighted option
 * - Click outside closes dropdown
 *
 * @dependencies
 * - useControllable hook for state management
 * - useFloating hook for dropdown positioning
 * - useId hook for unique IDs
 * - React Portal for dropdown rendering
 *
 * @see Autocomplete - For searchable dropdown with filtering
 */
export function Dropdown({
    options,
    value,
    defaultValue = '',
    onChange,
    placeholder = 'Select...',
    label,
    helperText,
    error,
    size = 'md',
    disabled = false,
    fullWidth = false,
    className = '',
}: DropdownProps) {
    const [current, setCurrent] = useControllable(value, defaultValue, onChange)
    const [open, setOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(-1)
    const [triggerWidth, setTriggerWidth] = useState(0)
    const typeAheadRef = useRef('')
    const typeAheadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const listboxRef = useRef<HTMLDivElement | null>(null)

    const labelId = useId(undefined, 'dropdown-label')
    const listboxId = useId(undefined, 'dropdown-listbox')

    const { x, y, update } = useFloating(triggerRef, listboxRef, {
        placement: 'bottom',
        offset: 4,
        flip: true,
    })

    const selectedOption = useMemo(
        () => options.find((o) => o.value === current),
        [options, current],
    )

    const enabledIndices = useMemo(
        () =>
            options.reduce<number[]>((acc, o, i) => {
                if (!o.disabled) acc.push(i)
                return acc
            }, []),
        [options],
    )

    // Close on click outside — ignores clicks on trigger and listbox
    // to avoid the pointerdown/click toggle flicker
    useEffect(() => {
        if (!open) return

        function handlePointerDown(event: PointerEvent) {
            if (triggerRef.current?.contains(event.target as Node)) return
            if (listboxRef.current?.contains(event.target as Node)) return
            setOpen(false)
            setHighlightedIndex(-1)
        }

        document.addEventListener('pointerdown', handlePointerDown)
        return () =>
            document.removeEventListener('pointerdown', handlePointerDown)
    }, [open])

    // On open: capture trigger width, highlight selected option, schedule position update
    useEffect(() => {
        if (!open) return

        if (triggerRef.current) {
            setTriggerWidth(triggerRef.current.getBoundingClientRect().width)
        }

        const selectedIdx = options.findIndex((o) => o.value === current)
        if (selectedIdx !== -1 && !options[selectedIdx].disabled) {
            setHighlightedIndex(selectedIdx)
        } else if (enabledIndices.length > 0) {
            setHighlightedIndex(enabledIndices[0])
        } else {
            setHighlightedIndex(-1)
        }

        const id = requestAnimationFrame(() => update())
        return () => cancelAnimationFrame(id)
    }, [open, options, current, enabledIndices, update])

    // Scroll highlighted option into view
    useEffect(() => {
        if (!open || highlightedIndex === -1) return
        document
            .getElementById(`${listboxId}-option-${highlightedIndex}`)
            ?.scrollIntoView({ block: 'nearest' })
    }, [highlightedIndex, open, listboxId])

    function handleKeyDown(event: React.KeyboardEvent) {
        // --- Closed state ---
        if (!open) {
            if (
                event.key === 'Enter' ||
                event.key === ' ' ||
                event.key === 'ArrowDown' ||
                event.key === 'ArrowUp'
            ) {
                event.preventDefault()
                setOpen(true)
            }
            return
        }

        // --- Open state ---
        switch (event.key) {
            case 'ArrowDown': {
                event.preventDefault()
                const pos = enabledIndices.indexOf(highlightedIndex)
                setHighlightedIndex(
                    enabledIndices[(pos + 1) % enabledIndices.length],
                )
                break
            }
            case 'ArrowUp': {
                event.preventDefault()
                const pos = enabledIndices.indexOf(highlightedIndex)
                setHighlightedIndex(
                    enabledIndices[
                        (pos - 1 + enabledIndices.length) %
                            enabledIndices.length
                    ],
                )
                break
            }
            case 'Home':
                event.preventDefault()
                if (enabledIndices.length > 0)
                    setHighlightedIndex(enabledIndices[0])
                break
            case 'End':
                event.preventDefault()
                if (enabledIndices.length > 0)
                    setHighlightedIndex(
                        enabledIndices[enabledIndices.length - 1],
                    )
                break
            case 'Enter':
            case ' ': {
                event.preventDefault()
                const opt = options[highlightedIndex]
                if (opt && !opt.disabled) {
                    setCurrent(opt.value)
                    setOpen(false)
                }
                break
            }
            case 'Escape':
                event.preventDefault()
                setOpen(false)
                break
            default:
                // Type-ahead: typing characters jumps to matching option
                if (event.key.length === 1) {
                    typeAheadRef.current += event.key.toLowerCase()
                    if (typeAheadTimerRef.current)
                        clearTimeout(typeAheadTimerRef.current)
                    typeAheadTimerRef.current = setTimeout(() => {
                        typeAheadRef.current = ''
                    }, 500)
                    const matchIdx = options.findIndex(
                        (o, i) =>
                            !o.disabled &&
                            enabledIndices.includes(i) &&
                            o.label
                                .toLowerCase()
                                .startsWith(typeAheadRef.current),
                    )
                    if (matchIdx !== -1) setHighlightedIndex(matchIdx)
                }
        }
    }

    return (
        <div
            className={[fullWidth ? 'w-full' : 'inline-block', className]
                .filter(Boolean)
                .join(' ')}
        >
            {label && (
                <label
                    id={labelId}
                    className="block mb-1.5 text-sm font-medium text-foreground"
                >
                    {label}
                </label>
            )}

            <button
                ref={triggerRef}
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-labelledby={label ? labelId : undefined}
                aria-activedescendant={
                    open && highlightedIndex !== -1
                        ? `${listboxId}-option-${highlightedIndex}`
                        : undefined
                }
                aria-controls={open ? listboxId : undefined}
                disabled={disabled}
                className={[
                    'flex w-full items-center justify-between rounded-md border',
                    'bg-input-bg text-left transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    error
                        ? 'border-error'
                        : 'border-input-border hover:border-foreground/30',
                    disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                    triggerSizeClasses[size],
                ]
                    .filter(Boolean)
                    .join(' ')}
                onClick={() => setOpen((prev) => !prev)}
                onKeyDown={handleKeyDown}
            >
                <span
                    className={
                        selectedOption ? 'text-foreground' : 'text-muted-foreground'
                    }
                >
                    {selectedOption?.label ?? placeholder}
                </span>
                <svg
                    className={[
                        'h-4 w-4 shrink-0 text-muted-foreground',
                        'transition-transform duration-fast',
                        open ? 'rotate-180' : '',
                    ].join(' ')}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>

            {(helperText || error) && (
                <p
                    className={[
                        'mt-1.5 text-xs',
                        error ? 'text-error' : 'text-muted-foreground',
                    ].join(' ')}
                >
                    {error ?? helperText}
                </p>
            )}

            {open &&
                createPortal(
                    <div
                        ref={listboxRef}
                        id={listboxId}
                        role="listbox"
                        aria-labelledby={label ? labelId : undefined}
                        className="fixed z-50 max-h-60 overflow-y-auto rounded-md border border-border bg-surface-elevated py-1 shadow-lg"
                        style={{ left: x, top: y, width: triggerWidth }}
                    >
                        {options.map((option, index) => {
                            const isSelected = option.value === current
                            const isHighlighted = index === highlightedIndex

                            return (
                                <div
                                    key={option.value}
                                    id={`${listboxId}-option-${index}`}
                                    role="option"
                                    aria-selected={isSelected}
                                    aria-disabled={option.disabled || undefined}
                                    className={[
                                        'flex cursor-default select-none items-center justify-between',
                                        optionSizeClasses[size],
                                        option.disabled
                                            ? 'text-disabled pointer-events-none'
                                            : isHighlighted
                                              ? 'bg-foreground/5 text-foreground'
                                              : 'text-foreground hover:bg-foreground/5',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                    onClick={() => {
                                        if (option.disabled) return
                                        setCurrent(option.value)
                                        setOpen(false)
                                        triggerRef.current?.focus()
                                    }}
                                    onMouseEnter={() => {
                                        if (!option.disabled)
                                            setHighlightedIndex(index)
                                    }}
                                >
                                    {option.label}
                                    {isSelected && (
                                        <svg
                                            className="h-4 w-4 text-primary"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            aria-hidden="true"
                                        >
                                            <path d="M5 12l5 5L20 7" />
                                        </svg>
                                    )}
                                </div>
                            )
                        })}
                    </div>,
                    document.body,
                )}
        </div>
    )
}
