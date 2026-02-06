import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useControllable } from '@/hooks/use-controllable'
import { useFloating } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'

import type { DropdownOption } from '../dropdown'

/**
 * Props for the Autocomplete component
 */
export interface AutocompleteProps {
    /** Array of selectable options */
    options: DropdownOption[]
    /** Controlled selected value */
    value?: string
    /** Default value for uncontrolled mode @default '' */
    defaultValue?: string
    /** Change handler - receives selected value */
    onChange?: (value: string) => void
    /** Custom filter function. Default: case-insensitive label match */
    filterFn?: (option: DropdownOption, inputValue: string) => boolean
    /** Placeholder text @default 'Type to search...' */
    placeholder?: string
    /** Label text */
    label?: string
    /** Helper text below the input */
    helperText?: string
    /** Error message */
    error?: string
    /** Size of the input @default 'md' */
    size?: 'sm' | 'md' | 'lg'
    /** Disable the component @default false */
    disabled?: boolean
    /** Full width of parent @default false */
    fullWidth?: boolean
    /** Text shown when no options match @default 'No results found' */
    noResultsText?: string
    /** Additional CSS classes */
    className?: string
}

const inputSizeClasses: Record<string, string> = {
    sm: 'h-8 px-3 pr-7 text-xs',
    md: 'h-10 px-3 pr-8 text-sm',
    lg: 'h-12 px-4 pr-9 text-base',
}

const optionSizeClasses: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base',
}

function defaultFilterFn(option: DropdownOption, search: string): boolean {
    return option.label.toLowerCase().includes(search.toLowerCase())
}

function highlightMatch(text: string, search: string): ReactNode {
    const trimmed = search.trim()
    if (!trimmed) return text
    const idx = text.toLowerCase().indexOf(trimmed.toLowerCase())
    if (idx === -1) return text
    return (
        <>
            {text.slice(0, idx)}
            <mark className="bg-warning/20">{text.slice(idx, idx + trimmed.length)}</mark>
            {text.slice(idx + trimmed.length)}
        </>
    )
}

/**
 * Autocomplete - Searchable dropdown with type-ahead filtering
 *
 * @description
 * An advanced combobox component with:
 * - Real-time filtering as you type
 * - Keyboard navigation (Arrow keys, Enter, Escape, Home, End)
 * - Highlighted search matches in results
 * - Custom filter function support
 * - ARIA combobox pattern for accessibility
 * - Floating dropdown positioned using portal
 *
 * @example
 * Basic autocomplete:
 * ```tsx
 * <Autocomplete
 *   label="Search country"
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
 * With custom filter:
 * ```tsx
 * <Autocomplete
 *   options={users}
 *   filterFn={(option, search) =>
 *     option.label.toLowerCase().includes(search.toLowerCase()) ||
 *     option.value.toLowerCase().includes(search.toLowerCase())
 *   }
 * />
 * ```
 *
 * @param {AutocompleteProps} props - Component props
 * @returns {JSX.Element} Rendered autocomplete input
 *
 * @accessibility
 * - ARIA combobox with aria-autocomplete="list"
 * - Live region announces result count to screen readers
 * - Keyboard navigation with arrow keys
 * - aria-activedescendant for highlighted option
 *
 * @dependencies
 * - useControllable hook for state management
 * - useFloating hook for dropdown positioning
 * - useId hook for unique IDs
 * - React Portal for dropdown rendering
 *
 * @see Dropdown - For selection without typing/filtering
 */
export function Autocomplete({
    options,
    value,
    defaultValue = '',
    onChange,
    filterFn = defaultFilterFn,
    placeholder = 'Type to search...',
    label,
    helperText,
    error,
    size = 'md',
    disabled = false,
    fullWidth = false,
    noResultsText = 'No results found',
    className = '',
}: AutocompleteProps) {
    // Selected value — controlled / uncontrolled
    const [current, setCurrent] = useControllable(value, defaultValue, onChange)

    // Input text is separate from the selected value
    const [inputValue, setInputValue] = useState(() => {
        const sel = options.find((o) => o.value === (value ?? defaultValue))
        return sel?.label ?? ''
    })
    const [open, setOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(-1)
    const [inputWidth, setInputWidth] = useState(0)

    // Flag: skip the next sync-from-current effect when the change originated
    // from user typing (otherwise clearing `current` would overwrite inputValue)
    const skipSyncRef = useRef(false)

    const inputRef = useRef<HTMLInputElement | null>(null)
    const listboxRef = useRef<HTMLDivElement | null>(null)

    const labelId = useId(undefined, 'autocomplete-label')
    const listboxId = useId(undefined, 'autocomplete-listbox')
    const liveRegionId = useId(undefined, 'autocomplete-live')

    const { x, y, update } = useFloating(inputRef, listboxRef, {
        placement: 'bottom',
        offset: 4,
        flip: true,
    })

    // --- Derived ---
    const filteredOptions = useMemo(() => {
        const trimmed = inputValue.trim()
        if (!trimmed) return options
        return options.filter((o) => filterFn(o, trimmed))
    }, [options, inputValue, filterFn])

    const enabledFilteredIndices = useMemo(
        () =>
            filteredOptions.reduce<number[]>((acc, o, i) => {
                if (!o.disabled) acc.push(i)
                return acc
            }, []),
        [filteredOptions],
    )

    // Sync inputValue when `current` changes from an external source
    // (e.g. consumer updating the controlled value prop)
    useEffect(() => {
        if (skipSyncRef.current) {
            skipSyncRef.current = false
            return
        }
        const opt = options.find((o) => o.value === current)
        setInputValue(opt?.label ?? '')
    }, [current, options])

    // Reset highlight when filtered list changes
    useEffect(() => {
        setHighlightedIndex(-1)
    }, [inputValue])

    // Capture input width & update floating position when opening
    useEffect(() => {
        if (!open) return
        if (inputRef.current) {
            setInputWidth(inputRef.current.getBoundingClientRect().width)
        }
        const id = requestAnimationFrame(() => update())
        return () => cancelAnimationFrame(id)
    }, [open, update])

    // Scroll highlighted option into view
    useEffect(() => {
        if (!open || highlightedIndex === -1) return
        document
            .getElementById(`${listboxId}-option-${highlightedIndex}`)
            ?.scrollIntoView({ block: 'nearest' })
    }, [highlightedIndex, open, listboxId])

    // --- Handlers ---
    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
        const val = e.target.value
        setInputValue(val)
        setOpen(true)

        // Clear selection when input diverges from selected label
        const selectedOpt = options.find((o) => o.value === current)
        if (selectedOpt?.label !== val) {
            skipSyncRef.current = true
            setCurrent('')
        }
    }

    function selectOption(option: DropdownOption) {
        setInputValue(option.label)
        setCurrent(option.value)
        setOpen(false)
        inputRef.current?.focus()
    }

    function clearValue() {
        setInputValue('')
        skipSyncRef.current = true
        setCurrent('')
        inputRef.current?.focus()
    }

    function handleKeyDown(event: React.KeyboardEvent) {
        if (!open) {
            if (event.key === 'ArrowDown') {
                event.preventDefault()
                setOpen(true)
            }
            return
        }

        switch (event.key) {
            case 'ArrowDown': {
                event.preventDefault()
                if (enabledFilteredIndices.length === 0) break
                const pos = enabledFilteredIndices.indexOf(highlightedIndex)
                setHighlightedIndex(
                    enabledFilteredIndices[
                        (pos + 1) % enabledFilteredIndices.length
                    ],
                )
                break
            }
            case 'ArrowUp': {
                event.preventDefault()
                if (enabledFilteredIndices.length === 0) break
                const pos = enabledFilteredIndices.indexOf(highlightedIndex)
                setHighlightedIndex(
                    enabledFilteredIndices[
                        (pos - 1 + enabledFilteredIndices.length) %
                            enabledFilteredIndices.length
                    ],
                )
                break
            }
            case 'Home':
                event.preventDefault()
                if (enabledFilteredIndices.length > 0)
                    setHighlightedIndex(enabledFilteredIndices[0])
                break
            case 'End':
                event.preventDefault()
                if (enabledFilteredIndices.length > 0)
                    setHighlightedIndex(
                        enabledFilteredIndices[
                            enabledFilteredIndices.length - 1
                        ],
                    )
                break
            case 'Enter': {
                event.preventDefault()
                const opt = filteredOptions[highlightedIndex]
                if (opt && !opt.disabled) selectOption(opt)
                break
            }
            case 'Escape':
                event.preventDefault()
                setOpen(false)
                inputRef.current?.focus()
                break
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
                    htmlFor={`${listboxId}-input`}
                    className="block mb-1.5 text-sm font-medium text-foreground"
                >
                    {label}
                </label>
            )}

            <div className="relative">
                <input
                    ref={inputRef}
                    id={`${listboxId}-input`}
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-haspopup="listbox"
                    aria-controls={open ? listboxId : undefined}
                    aria-activedescendant={
                        open && highlightedIndex !== -1
                            ? `${listboxId}-option-${highlightedIndex}`
                            : undefined
                    }
                    aria-labelledby={label ? labelId : undefined}
                    aria-describedby={liveRegionId}
                    value={inputValue}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={[
                        'w-full rounded-md border',
                        'bg-input-bg text-foreground transition-colors',
                        'focus:outline-2 focus:outline-offset-2 focus:outline-ring',
                        error
                            ? 'border-error'
                            : 'border-input-border hover:border-foreground/30',
                        disabled ? 'cursor-not-allowed opacity-50' : '',
                        inputSizeClasses[size],
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    onChange={handleInputChange}
                    onFocus={() => setOpen(true)}
                    onBlur={() => setOpen(false)}
                    onKeyDown={handleKeyDown}
                />

                {/* Clear button */}
                {inputValue && !disabled && (
                    <button
                        type="button"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label="Clear"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={clearValue}
                    >
                        <svg
                            className="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Live region for screen readers */}
            <div
                id={liveRegionId}
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="sr-only"
            >
                {open
                    ? filteredOptions.length > 0
                        ? `${filteredOptions.length} result${filteredOptions.length === 1 ? '' : 's'} available`
                        : noResultsText
                    : ''}
            </div>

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
                        style={{ left: x, top: y, width: inputWidth }}
                    >
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option, index) => {
                                const isHighlighted = index === highlightedIndex
                                const isSelected = option.value === current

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
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => {
                                            if (!option.disabled)
                                                selectOption(option)
                                        }}
                                        onMouseEnter={() => {
                                            if (!option.disabled)
                                                setHighlightedIndex(index)
                                        }}
                                    >
                                        <span>
                                            {highlightMatch(option.label, inputValue)}
                                        </span>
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
                            })
                        ) : (
                            <div
                                className={[
                                    'text-muted-foreground',
                                    optionSizeClasses[size],
                                ].join(' ')}
                            >
                                {noResultsText}
                            </div>
                        )}
                    </div>,
                    document.body,
                )}
        </div>
    )
}
