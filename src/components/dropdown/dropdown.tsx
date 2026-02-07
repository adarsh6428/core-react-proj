import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useControllable } from '@/hooks/use-controllable'
import { useFloating } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'

export interface DropdownOption {
    value: string

    label: string

    disabled?: boolean
}

export interface DropdownProps {
    options: DropdownOption[]

    value?: string

    defaultValue?: string

    onChange?: (value: string) => void

    placeholder?: string

    label?: string

    helperText?: string

    error?: string

    size?: 'sm' | 'md' | 'lg'

    variant?: 'outlined' | 'filled' | 'contained'

    disabled?: boolean

    fullWidth?: boolean

    className?: string
}

const triggerVariantClasses: Record<string, string> = {
    outlined: 'border border-input-border bg-input-bg',
    filled: 'border-2 border-transparent bg-surface',
    contained: 'border-2 border-transparent bg-primary/10',
}

const triggerVariantFocusClasses: Record<string, string> = {
    outlined: 'focus-visible:border-ring focus-visible:bg-input-bg',
    filled: 'focus-visible:border-ring focus-visible:bg-surface',
    contained: 'focus-visible:border-ring focus-visible:bg-primary/15',
}

const triggerVariantHoverClasses: Record<string, string> = {
    outlined: 'hover:border-foreground/30',
    filled: 'hover:bg-surface-elevated',
    contained: 'hover:bg-primary/20',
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
    variant = 'outlined',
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
        placement: 'bottom-start',
        offset: 4,
        flip: true,
    })

    const selectedOption = useMemo(
        () => options.find((o) => o.value === current),
        [options, current]
    )

    const enabledIndices = useMemo(
        () =>
            options.reduce<number[]>((acc, o, i) => {
                if (!o.disabled) acc.push(i)
                return acc
            }, []),
        [options]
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

    // On open: capture trigger width, highlight selected option, update position
    // useLayoutEffect runs before paint, preventing a visible flash at (0,0)
    useLayoutEffect(() => {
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

        update()
    }, [open, options, current, enabledIndices, update])

    // Close dropdown when the page scrolls (but not when scrolling within the dropdown)
    useEffect(() => {
        if (!open) return
        function handleScroll(e: Event) {
            if (listboxRef.current?.contains(e.target as Node)) return
            setOpen(false)
            setHighlightedIndex(-1)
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
                    enabledIndices[(pos + 1) % enabledIndices.length]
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
                    ]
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
                        enabledIndices[enabledIndices.length - 1]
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
                                .startsWith(typeAheadRef.current)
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
                    'flex w-full items-center justify-between rounded-md transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    triggerVariantClasses[variant],
                    triggerVariantFocusClasses[variant],
                    error
                        ? 'border-error'
                        : triggerVariantHoverClasses[variant],
                    disabled
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer',
                    triggerSizeClasses[size],
                ]
                    .filter(Boolean)
                    .join(' ')}
                onClick={() => setOpen((prev) => !prev)}
                onKeyDown={handleKeyDown}
            >
                <span
                    className={
                        selectedOption
                            ? 'text-foreground'
                            : 'text-muted-foreground'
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
                        className="fixed z-50 overflow-hidden rounded-md border border-border bg-background shadow-lg"
                        style={{ left: x, top: y, width: triggerWidth }}
                    >
                        <div className="max-h-60 overflow-y-auto py-1">
                            {options.map((option, index) => {
                                const isSelected = option.value === current
                                const isHighlighted = index === highlightedIndex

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
                                        onClick={() => {
                                            if (option.disabled) return
                                            setCurrent(option.value)
                                            setOpen(false)
                                            triggerRef.current?.focus()
                                        }}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === 'Enter' &&
                                                !option.disabled
                                            ) {
                                                setCurrent(option.value)
                                                setOpen(false)
                                                triggerRef.current?.focus()
                                            }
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
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    )
}
