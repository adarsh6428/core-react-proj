import type { ReactNode } from 'react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useControllable } from '@/hooks/use-controllable'
import { useFloating } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'

import type { DropdownOption } from '../dropdown'

export interface AutocompleteProps {
    options: DropdownOption[]

    value?: string

    defaultValue?: string

    onChange?: (value: string) => void

    filterFn?: (option: DropdownOption, inputValue: string) => boolean

    placeholder?: string

    label?: string

    helperText?: string

    error?: string

    size?: 'sm' | 'md' | 'lg'

    variant?: 'outlined' | 'filled' | 'contained'

    disabled?: boolean

    fullWidth?: boolean

    noResultsText?: string

    className?: string
}

const inputVariantClasses: Record<string, string> = {
    outlined: 'border border-input-border bg-input-bg',
    filled: 'border-2 border-transparent bg-surface',
    contained: 'border-2 border-transparent bg-primary/10',
}

const inputVariantFocusClasses: Record<string, string> = {
    outlined: 'focus:border-ring focus:bg-input-bg',
    filled: 'focus:border-ring focus:bg-surface',
    contained: 'focus:border-ring focus:bg-primary/15',
}

const inputVariantHoverClasses: Record<string, string> = {
    outlined: 'hover:border-foreground/30',
    filled: 'hover:bg-surface-elevated',
    contained: 'hover:bg-primary/20',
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
            <mark className="bg-warning/20">
                {text.slice(idx, idx + trimmed.length)}
            </mark>
            {text.slice(idx + trimmed.length)}
        </>
    )
}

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
    variant = 'outlined',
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

    // Sync inputValue when the controlled `value` prop changes externally.
    // Uses React's "adjusting state during render" pattern — no effect needed.
    const [prevValue, setPrevValue] = useState(value)
    if (value !== prevValue) {
        setPrevValue(value)
        const opt = options.find((o) => o.value === value)
        setInputValue(opt?.label ?? '')
    }

    const inputRef = useRef<HTMLInputElement | null>(null)
    const listboxRef = useRef<HTMLDivElement | null>(null)

    const labelId = useId(undefined, 'autocomplete-label')
    const listboxId = useId(undefined, 'autocomplete-listbox')
    const liveRegionId = useId(undefined, 'autocomplete-live')

    const { x, y, update } = useFloating(inputRef, listboxRef, {
        placement: 'bottom-start',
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
        [filteredOptions]
    )

    // Capture input width & update floating position when opening
    // useLayoutEffect runs before paint, preventing a visible flash at (0,0)
    useLayoutEffect(() => {
        if (!open) return
        if (inputRef.current) {
            setInputWidth(inputRef.current.getBoundingClientRect().width)
        }
        update()
    }, [open, update])

    // Close dropdown when the page scrolls (but not when scrolling within the dropdown)
    useEffect(() => {
        if (!open) return
        function handleScroll(e: Event) {
            if (listboxRef.current?.contains(e.target as Node)) return
            setOpen(false)
        }
        window.addEventListener('scroll', handleScroll, true)
        return () => window.removeEventListener('scroll', handleScroll, true)
    }, [open])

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
        setHighlightedIndex(-1)
        setOpen(true)

        // Clear selection when input diverges from selected label
        const selectedOpt = options.find((o) => o.value === current)
        if (selectedOpt?.label !== val) {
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
                    ]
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
                    ]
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
                        ]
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
                        'w-full rounded-md transition-colors',
                        'focus:outline-2 focus:outline-offset-2 focus:outline-ring',
                        inputVariantClasses[variant],
                        inputVariantFocusClasses[variant],
                        error
                            ? 'border-error'
                            : inputVariantHoverClasses[variant],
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
                        className="fixed z-50 overflow-hidden rounded-md border border-border bg-background shadow-lg"
                        style={{ left: x, top: y, width: inputWidth }}
                    >
                        <div className="max-h-60 overflow-y-auto py-1">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option, index) => {
                                    const isHighlighted =
                                        index === highlightedIndex
                                    const isSelected = option.value === current

                                    return (
                                        <div
                                            key={option.value}
                                            id={`${listboxId}-option-${index}`}
                                            role="option"
                                            tabIndex={-1}
                                            aria-selected={isSelected}
                                            aria-disabled={
                                                option.disabled || undefined
                                            }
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
                                            onMouseDown={(e) =>
                                                e.preventDefault()
                                            }
                                            onClick={() => {
                                                if (!option.disabled)
                                                    selectOption(option)
                                            }}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' &&
                                                    !option.disabled
                                                )
                                                    selectOption(option)
                                            }}
                                            onMouseEnter={() => {
                                                if (!option.disabled)
                                                    setHighlightedIndex(index)
                                            }}
                                        >
                                            <span>
                                                {highlightMatch(
                                                    option.label,
                                                    inputValue
                                                )}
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
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    )
}
