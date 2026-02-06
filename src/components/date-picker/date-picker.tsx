import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useFloating } from '@/hooks/use-floating'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import { useId } from '@/hooks/use-id'

/**
 * Props for the DatePicker component
 */
export interface DatePickerProps {
    /** Single date, date range, or age (DOB with computed age) @default 'single' */
    mode?: 'single' | 'range' | 'age'
    /** Selected date for single/age mode */
    value?: Date | null
    /** Selected date range for range mode */
    rangeValue?: { start: Date; end: Date } | null
    /** Called when date changes (single/age mode) */
    onChange?: (date: Date | null) => void
    /** Called when date range changes (range mode) */
    onRangeChange?: (range: { start: Date; end: Date } | null) => void
    /** Label text */
    label?: string
    /** Helper text below the input */
    helperText?: string
    /** Error message */
    error?: string
    /** Size of the input @default 'md' */
    size?: 'sm' | 'md' | 'lg'
    /** Minimum selectable date */
    minDate?: Date
    /** Maximum selectable date */
    maxDate?: Date
    /** Function to disable specific dates */
    disabledDates?: (date: Date) => boolean
    /** Locale for formatting (default: browser locale) */
    locale?: string
    /** Placeholder text @default 'Select date' */
    placeholder?: string
    /** Disable the entire component @default false */
    disabled?: boolean
    /** Full width of parent @default false */
    fullWidth?: boolean
    /** Additional CSS classes */
    className?: string
}

const sizeClasses = {
    sm: {
        input: 'px-3 py-1.5 text-sm',
        calendar: 'text-sm',
        dayButton: 'h-8 w-8 text-sm',
    },
    md: {
        input: 'px-3 py-2 text-base',
        calendar: 'text-base',
        dayButton: 'h-10 w-10 text-base',
    },
    lg: {
        input: 'px-4 py-3 text-lg',
        calendar: 'text-lg',
        dayButton: 'h-12 w-12 text-lg',
    },
}

// Utility functions for date manipulation
function isSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate()
}

function isSameMonth(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth()
}

function addMonths(date: Date, months: number): Date {
    const result = new Date(date)
    result.setMonth(result.getMonth() + months)
    return result
}

function startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1)
}

function startOfWeek(date: Date, locale: string): Date {
    const result = new Date(date)
    const day = result.getDay()
    const firstDayOfWeek = new Intl.DateTimeFormat(locale, { weekday: 'long' })
        .format(new Date(2021, 0, 3)) // Jan 3, 2021 was a Sunday
        .toLowerCase() === 'sunday' ? 0 : 1 // Simplified, should use locale-aware approach
    
    const diff = (day - firstDayOfWeek + 7) % 7
    result.setDate(result.getDate() - diff)
    return result
}

function formatDate(date: Date, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(date)
}

function formatRange(start: Date, end: Date, locale: string): string {
    const formatter = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })
    return `${formatter.format(start)} - ${formatter.format(end)}`
}

function calculateAge(birthDate: Date): string {
    const today = new Date()
    let years = today.getFullYear() - birthDate.getFullYear()
    let months = today.getMonth() - birthDate.getMonth()
    let days = today.getDate() - birthDate.getDate()

    if (days < 0) {
        months--
        const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0)
        days += lastMonth.getDate()
    }

    if (months < 0) {
        years--
        months += 12
    }

    const parts = []
    if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`)
    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`)
    if (days > 0 || parts.length === 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`)

    return parts.join(', ')
}

function CalendarGrid({
    currentMonth,
    selectedDate,
    selectedRange,
    minDate,
    maxDate,
    disabledDates,
    locale,
    onDateSelect,
    size = 'md',
}: {
    currentMonth: Date
    selectedDate?: Date | null
    selectedRange?: { start: Date; end: Date } | null
    minDate?: Date
    maxDate?: Date
    disabledDates?: (date: Date) => boolean
    locale: string
    onDateSelect: (date: Date) => void
    size?: 'sm' | 'md' | 'lg'
}) {
    const monthStart = startOfMonth(currentMonth)
    const calendarStart = startOfWeek(monthStart, locale)
    const calendarEnd = new Date(calendarStart)
    calendarEnd.setDate(calendarEnd.getDate() + 41) // 6 weeks

    const weekDays = useMemo(() => {
        const days = []
        const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
        for (let i = 0; i < 7; i++) {
            const date = new Date(2021, 0, 3 + i) // Start from Sunday
            days.push(formatter.format(date))
        }
        return days
    }, [locale])

    const isDateDisabled = useCallback((date: Date) => {
        if (minDate && date < minDate) return true
        if (maxDate && date > maxDate) return true
        if (disabledDates && disabledDates(date)) return true
        return false
    }, [minDate, maxDate, disabledDates])

    const isDateSelected = useCallback((date: Date) => {
        if (selectedDate && isSameDay(date, selectedDate)) return true
        if (selectedRange) {
            if (isSameDay(date, selectedRange.start) || isSameDay(date, selectedRange.end)) return true
            if (date > selectedRange.start && date < selectedRange.end) return true
        }
        return false
    }, [selectedDate, selectedRange])

    const isDateInRange = useCallback((date: Date) => {
        if (!selectedRange) return false
        return date > selectedRange.start && date < selectedRange.end
    }, [selectedRange])

    const classes = sizeClasses[size]

    return (
        <div className={`p-2 ${classes.calendar}`}>
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
                {weekDays.map((day) => (
                    <div
                        key={day}
                        className="text-center text-xs font-medium text-muted-foreground p-1"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 42 }, (_, i) => {
                    const date = new Date(calendarStart)
                    date.setDate(calendarStart.getDate() + i)
                    
                    const isCurrentMonth = isSameMonth(date, currentMonth)
                    const isSelected = isDateSelected(date)
                    const isInRange = isDateInRange(date)
                    const isDisabled = isDateDisabled(date)
                    const isToday = isSameDay(date, new Date())

                    return (
                        <button
                            key={date.toISOString()}
                            type="button"
                            disabled={isDisabled}
                            className={[
                                classes.dayButton,
                                'rounded-md border transition-all duration-fast',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isCurrentMonth ? 'text-foreground' : 'text-muted-foreground/50',
                                isSelected ? 'bg-primary text-primary-foreground border-primary' : 'border-transparent',
                                isInRange && !isSelected ? 'bg-primary/20 border-primary/40' : '',
                                isToday && !isSelected ? 'border-input-border bg-surface' : '',
                                isDisabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-surface-elevated cursor-pointer',
                            ].filter(Boolean).join(' ')}
                            onClick={() => !isDisabled && onDateSelect(date)}
                            aria-label={new Intl.DateTimeFormat(locale, {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            }).format(date)}
                            aria-selected={isSelected}
                            aria-disabled={isDisabled}
                        >
                            {date.getDate()}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

/**
 * DatePicker - Comprehensive date selection component with calendar UI
 *
 * @description
 * A feature-rich date picker supporting:
 * - **Single mode**: Select a single date
 * - **Range mode**: Select start and end dates
 * - **Age mode**: Select DOB with automatic age calculation
 * - Month/year navigation
 * - Min/max date constraints
 * - Custom date disabling logic
 * - Locale-aware formatting
 * - Keyboard navigation with Escape key support
 *
 * @example
 * Single date selection:
 * ```tsx
 * <DatePicker
 *   label="Birth Date"
 *   value={birthDate}
 *   onChange={setBirthDate}
 *   maxDate={new Date()}
 * />
 * ```
 *
 * @example
 * Date range selection:
 * ```tsx
 * <DatePicker
 *   mode="range"
 *   label="Trip dates"
 *   rangeValue={tripDates}
 *   onRangeChange={setTripDates}
 *   minDate={new Date()}
 * />
 * ```
 *
 * @example
 * Age calculation:
 * ```tsx
 * <DatePicker
 *   mode="age"
 *   label="Date of Birth"
 *   value={dob}
 *   onChange={setDob}
 *   helperText="Age will be calculated automatically"
 * />
 * ```
 *
 * @example
 * With custom disabled dates:
 * ```tsx
 * <DatePicker
 *   disabledDates={(date) => {
 *     const day = date.getDay()
 *     return day === 0 || day === 6 // Disable weekends
 *   }}
 * />
 * ```
 *
 * @param {DatePickerProps} props - Component props
 * @returns {JSX.Element} Rendered date picker with calendar
 *
 * @accessibility
 * - ARIA dialog for calendar popup
 * - aria-label on date buttons with full date format
 * - Focus trap within calendar
 * - Escape key closes calendar
 *
 * @dependencies
 * - useControllable hook for state management
 * - useFloating hook for calendar positioning
 * - useFocusTrap hook for accessibility
 * - useId hook for unique IDs
 *
 * @see TextField - For manual date entry with keyboard
 */
export function DatePicker({
    mode = 'single',
    value,
    rangeValue,
    onChange,
    onRangeChange,
    label,
    helperText,
    error,
    size = 'md',
    minDate,
    maxDate,
    disabledDates,
    locale = typeof navigator !== 'undefined' ? navigator.language : 'en-US',
    placeholder = 'Select date',
    disabled = false,
    fullWidth = false,
    className = '',
}: DatePickerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [rangeStart, setRangeStart] = useState<Date | null>(null)

    // Handle controlled/uncontrolled state
    const [selectedDate, setSelectedDate] = useControllable(value, null, onChange)
    const [selectedRange, setSelectedRange] = useControllable(rangeValue, null, onRangeChange)

    const inputId = useId(undefined, 'date-picker-input')
    const calendarId = useId(undefined, 'date-picker-calendar')
    const labelId = useId(undefined, 'date-picker-label')

    const inputRef = useRef<HTMLInputElement>(null)
    const calendarRef = useRef<HTMLDivElement>(null)
    
    const { x, y, update } = useFloating(inputRef, calendarRef, {
        placement: 'bottom-start',
    })

    // Focus trap for calendar
    useFocusTrap(calendarRef, isOpen)

    // Handle escape key to close calendar
    useEffect(() => {
        if (!isOpen) return

        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false)
                inputRef.current?.focus()
            }
        }

        document.addEventListener('keydown', handleEscape)
        return () => document.removeEventListener('keydown', handleEscape)
    }, [isOpen])

    // Update floating position when opening
    useEffect(() => {
        if (isOpen) {
            update()
        }
    }, [isOpen, update])

    // Format display value
    const displayValue = useMemo(() => {
        if (mode === 'range' && selectedRange) {
            return formatRange(selectedRange.start, selectedRange.end, locale)
        }
        if (mode === 'single' && selectedDate) {
            return formatDate(selectedDate, locale)
        }
        if (mode === 'age' && selectedDate) {
            return formatDate(selectedDate, locale)
        }
        return ''
    }, [mode, selectedDate, selectedRange, locale])

    // Handle date selection
    const handleDateSelect = useCallback((date: Date) => {
        if (mode === 'single' || mode === 'age') {
            setSelectedDate(date)
            setIsOpen(false)
        } else if (mode === 'range') {
            if (!rangeStart || (rangeStart && date < rangeStart)) {
                setRangeStart(date)
            } else {
                const newRange = { start: rangeStart, end: date }
                setSelectedRange(newRange)
                setRangeStart(null)
                setIsOpen(false)
            }
        }
    }, [mode, rangeStart, setSelectedDate, setSelectedRange])

    // Handle month navigation
    const handlePreviousMonth = useCallback(() => {
        setCurrentMonth(prev => addMonths(prev, -1))
    }, [])

    const handleNextMonth = useCallback(() => {
        setCurrentMonth(prev => addMonths(prev, 1))
    }, [])

    // Reset to current month when opening
    useEffect(() => {
        if (isOpen) {
            if (mode === 'single' && selectedDate) {
                setCurrentMonth(selectedDate)
            } else if (mode === 'range' && selectedRange?.start) {
                setCurrentMonth(selectedRange.start)
            } else {
                setCurrentMonth(new Date())
            }
        }
    }, [isOpen, mode, selectedDate, selectedRange])

    const classes = sizeClasses[size]

    return (
        <div className={`relative ${fullWidth ? 'w-full' : ''} ${className}`}>
            {label && (
                <label
                    id={labelId}
                    htmlFor={inputId}
                    className="block mb-2 text-sm font-medium text-foreground"
                >
                    {label}
                </label>
            )}

            <div className="relative">
                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    value={displayValue}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    className={[
                        'w-full rounded-md border bg-input-bg text-foreground placeholder:text-muted-foreground',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        'transition-colors duration-fast',
                        error ? 'border-error' : 'border-input-border',
                        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                        classes.input,
                    ].filter(Boolean).join(' ')}
                    aria-expanded={isOpen}
                    aria-haspopup="dialog"
                    aria-describedby={helperText || error ? `${inputId}-description` : undefined}
                    aria-invalid={error ? 'true' : undefined}
                />

                {/* Calendar icon */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg
                        className="w-4 h-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
            </div>

            {(helperText || error) && (
                <div
                    id={`${inputId}-description`}
                    className={`mt-1 text-sm ${error ? 'text-error' : 'text-muted-foreground'}`}
                >
                    {error || helperText}
                </div>
            )}

            {/* Age display */}
            {mode === 'age' && selectedDate && (
                <div className="mt-2 text-sm text-muted-foreground">
                    Age: {calculateAge(selectedDate)}
                </div>
            )}

            {/* Calendar popup */}
            {isOpen && (
                <div
                    ref={calendarRef}
                    style={{
                        position: 'fixed',
                        left: x,
                        top: y,
                        zIndex: 50,
                    }}
                >
                    <div
                        id={calendarId}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Choose date"
                        className="rounded-lg border bg-surface shadow-lg border-input-border"
                    >
                        {/* Calendar header */}
                        <div className="flex items-center justify-between p-3 border-b border-input-border">
                            <button
                                type="button"
                                onClick={handlePreviousMonth}
                                className="p-1 rounded-md hover:bg-surface-elevated transition-colors"
                                aria-label="Previous month"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            <div className="font-medium text-foreground">
                                {new Intl.DateTimeFormat(locale, {
                                    year: 'numeric',
                                    month: 'long',
                                }).format(currentMonth)}
                            </div>

                            <button
                                type="button"
                                onClick={handleNextMonth}
                                className="p-1 rounded-md hover:bg-surface-elevated transition-colors"
                                aria-label="Next month"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>

                        {/* Calendar grid */}
                        <CalendarGrid
                            currentMonth={currentMonth}
                            selectedDate={mode === 'single' || mode === 'age' ? selectedDate : undefined}
                            selectedRange={mode === 'range' ? selectedRange : undefined}
                            minDate={minDate}
                            maxDate={maxDate}
                            disabledDates={disabledDates}
                            locale={locale}
                            onDateSelect={handleDateSelect}
                            size={size}
                        />

                        {/* Range selection hint */}
                        {mode === 'range' && rangeStart && !selectedRange && (
                            <div className="px-3 py-2 border-t border-input-border text-sm text-muted-foreground">
                                Select end date
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
