import { useState, useCallback, useMemo, useRef, useEffect } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import { useId } from '@/hooks/use-id'

export type DatePickerView = 'day' | 'month' | 'year'
export type DatePickerOrientation = 'portrait' | 'landscape'

export interface DatePickerProps {
    /** The label for the date picker */
    label?: string
    /** The selected date value */
    value?: Date | null
    /** The default selected date when uncontrolled */
    defaultValue?: Date | null
    /** Callback when date changes */
    onChange?: (date: Date | null) => void
    /** Helper text to display below the input */
    helperText?: string
    /** Error message to display */
    error?: string
    /** Whether the date picker is disabled */
    disabled?: boolean
    /** Whether the date picker is read-only */
    readOnly?: boolean
    /** Form field name */
    name?: string
    /** Minimum selectable date */
    minDate?: Date
    /** Maximum selectable date */
    maxDate?: Date
    /** Disable specific dates */
    shouldDisableDate?: (date: Date) => boolean
    /** Locale for formatting */
    locale?: string
    /** Input placeholder */
    placeholder?: string
    /** Whether the input takes full width */
    fullWidth?: boolean
    /** Size variant */
    size?: 'sm' | 'md' | 'lg'
    /** Available views */
    views?: DatePickerView[]
    /** View to open to initially */
    openTo?: DatePickerView
    /** Years display order */
    yearsOrder?: 'asc' | 'desc'
    /** Orientation */
    orientation?: DatePickerOrientation
    /** Whether the field is clearable */
    clearable?: boolean
    /** Additional CSS classes */
    className?: string
}

const DATE_PICKER_VIEWS = ['day', 'month', 'year'] as const
const DATE_PICKER_SIZES = ['sm', 'md', 'lg'] as const
const DATE_PICKER_ORIENTATIONS = ['portrait', 'landscape'] as const

const sizeClasses = {
    sm: {
        input: 'px-3 py-1.5 text-sm',
        calendar: 'text-sm',
        dayButton: 'h-8 w-8 text-sm',
        monthButton: 'h-10 px-3 text-sm',
        yearButton: 'h-10 w-full text-sm',
    },
    md: {
        input: 'px-3 py-2 text-base',
        calendar: 'text-base',
        dayButton: 'h-10 w-10 text-base',
        monthButton: 'h-12 px-4 text-base',
        yearButton: 'h-12 w-full text-base',
    },
    lg: {
        input: 'px-4 py-3 text-lg',
        calendar: 'text-lg',
        dayButton: 'h-12 w-12 text-lg',
        monthButton: 'h-14 px-5 text-lg',
        yearButton: 'h-14 w-full text-lg',
    },
}

// Utility functions
function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    )
}

function isSameMonth(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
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
    const firstDayOfWeek =
        new Intl.DateTimeFormat(locale, { weekday: 'long' })
            .format(new Date(2021, 0, 3))
            .toLowerCase() === 'sunday'
            ? 0
            : 1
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

function formatMonth(date: Date, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
    }).format(date)
}

// Day View Component
function DayView({
    currentMonth,
    selectedDate,
    minDate,
    maxDate,
    shouldDisableDate,
    locale,
    onDateSelect,
    onMonthChange,
    size,
}: {
    currentMonth: Date
    selectedDate?: Date | null
    minDate?: Date
    maxDate?: Date
    shouldDisableDate?: (date: Date) => boolean
    locale: string
    onDateSelect: (date: Date) => void
    onMonthChange: (date: Date) => void
    size: 'sm' | 'md' | 'lg'
}) {
    const monthStart = startOfMonth(currentMonth)
    const calendarStart = startOfWeek(monthStart, locale)
    const calendarEnd = new Date(calendarStart)
    calendarEnd.setDate(calendarStart.getDate() + 41)

    const weekDays = useMemo(() => {
        const days = []
        const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })
        for (let i = 0; i < 7; i++) {
            const date = new Date(2021, 0, 3 + i)
            days.push(formatter.format(date))
        }
        return days
    }, [locale])

    const isDateDisabled = useCallback(
        (date: Date) => {
            if (minDate && date < minDate) return true
            if (maxDate && date > maxDate) return true
            if (shouldDisableDate?.(date)) return true
            return false
        },
        [minDate, maxDate, shouldDisableDate]
    )

    const classes = sizeClasses[size]

    return (
        <div className={`p-3 ${classes.calendar}`}>
            {/* Month header */}
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => onMonthChange(addMonths(currentMonth, -1))}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Previous month"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                </button>

                <div className="font-medium text-foreground">
                    {formatMonth(currentMonth, locale)}
                </div>

                <button
                    type="button"
                    onClick={() => onMonthChange(addMonths(currentMonth, 1))}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Next month"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                        />
                    </svg>
                </button>
            </div>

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
                    const isSelected =
                        selectedDate && isSameDay(date, selectedDate)
                    const isToday = isSameDay(date, new Date())
                    const isDisabled = isDateDisabled(date)

                    return (
                        <button
                            key={date.toISOString()}
                            type="button"
                            disabled={isDisabled}
                            className={[
                                classes.dayButton,
                                'rounded-md border transition-all duration-fast',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isCurrentMonth
                                    ? 'text-foreground'
                                    : 'text-muted-foreground/50',
                                isSelected
                                    ? 'bg-primary/10 border-2 border-primary text-primary font-bold rounded-full'
                                    : 'border-transparent',
                                isToday && !isSelected
                                    ? 'border-2 border-input-border bg-surface font-medium'
                                    : '',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'hover:bg-surface-elevated hover:border-surface-border hover:shadow-sm cursor-pointer',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            onClick={() => !isDisabled && onDateSelect(date)}
                            aria-label={new Intl.DateTimeFormat(locale, {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            }).format(date)}
                            aria-pressed={isSelected ? true : undefined}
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

// Month View Component
function MonthView({
    currentYear,
    selectedDate,
    minDate,
    maxDate,
    locale,
    onDateSelect,
    onYearChange,
    size,
}: {
    currentYear: number
    selectedDate?: Date | null
    minDate?: Date
    maxDate?: Date
    locale: string
    onDateSelect: (date: Date) => void
    onYearChange: (year: number) => void
    size: 'sm' | 'md' | 'lg'
}) {
    const months = useMemo(() => {
        const formatter = new Intl.DateTimeFormat(locale, { month: 'long' })
        return Array.from({ length: 12 }, (_, i) => ({
            name: formatter.format(new Date(2000, i, 1)),
            value: i,
        }))
    }, [locale])

    const isMonthDisabled = useCallback(
        (month: number) => {
            const date = new Date(currentYear, month, 1)
            if (minDate && date < startOfMonth(minDate)) return true
            if (maxDate && date > startOfMonth(maxDate)) return true
            return false
        },
        [currentYear, minDate, maxDate]
    )

    const classes = sizeClasses[size]

    return (
        <div className={`p-3 ${classes.calendar}`}>
            {/* Year header */}
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => onYearChange(currentYear - 1)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Previous year"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                </button>

                <div className="font-medium text-foreground">{currentYear}</div>

                <button
                    type="button"
                    onClick={() => onYearChange(currentYear + 1)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Next year"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                        />
                    </svg>
                </button>
            </div>

            {/* Months grid */}
            <div className="grid grid-cols-3 gap-2">
                {months.map((month) => {
                    const isSelected =
                        selectedDate &&
                        selectedDate.getFullYear() === currentYear &&
                        selectedDate.getMonth() === month.value
                    const isDisabled = isMonthDisabled(month.value)

                    return (
                        <button
                            key={month.value}
                            type="button"
                            disabled={isDisabled}
                            className={[
                                classes.monthButton,
                                'rounded-md border transition-all duration-fast',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isSelected
                                    ? 'bg-primary/10 border-2 border-primary text-primary font-bold rounded-full'
                                    : 'border-transparent',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'hover:bg-surface-elevated hover:border-surface-border hover:shadow-sm cursor-pointer',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            onClick={() =>
                                !isDisabled &&
                                onDateSelect(
                                    new Date(currentYear, month.value, 1)
                                )
                            }
                            aria-label={month.name}
                            aria-pressed={isSelected || undefined}
                            aria-disabled={isDisabled}
                        >
                            {month.name}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

// Year View Component
function YearView({
    currentDecade,
    selectedDate,
    minDate,
    maxDate,
    yearsOrder,
    onDateSelect,
    onDecadeChange,
    size,
}: {
    currentDecade: number
    selectedDate?: Date | null
    minDate?: Date
    maxDate?: Date
    yearsOrder: 'asc' | 'desc'
    onDateSelect: (date: Date) => void
    onDecadeChange: (decade: number) => void
    size: 'sm' | 'md' | 'lg'
}) {
    const years = useMemo(() => {
        const startYear = currentDecade
        const yearArray = Array.from({ length: 10 }, (_, i) => startYear + i)
        return yearsOrder === 'desc' ? yearArray.reverse() : yearArray
    }, [currentDecade, yearsOrder])

    const isYearDisabled = useCallback(
        (year: number) => {
            const date = new Date(year, 0, 1)
            if (minDate && date < minDate) return true
            if (maxDate && date > maxDate) return true
            return false
        },
        [minDate, maxDate]
    )

    const classes = sizeClasses[size]

    return (
        <div className={`p-3 ${classes.calendar}`}>
            {/* Decade header */}
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => onDecadeChange(currentDecade - 10)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Previous decade"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                </button>

                <div className="font-medium text-foreground">
                    {yearsOrder === 'desc' ? years[years.length - 1] : years[0]}{' '}
                    -{' '}
                    {yearsOrder === 'desc' ? years[0] : years[years.length - 1]}
                </div>

                <button
                    type="button"
                    onClick={() => onDecadeChange(currentDecade + 10)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm"
                    aria-label="Next decade"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                        />
                    </svg>
                </button>
            </div>

            {/* Years grid */}
            <div className="grid grid-cols-2 gap-2">
                {years.map((year) => {
                    const isSelected =
                        selectedDate && selectedDate.getFullYear() === year
                    const isDisabled = isYearDisabled(year)

                    return (
                        <button
                            key={year}
                            type="button"
                            disabled={isDisabled}
                            className={[
                                classes.yearButton,
                                'rounded-md border transition-all duration-fast',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isSelected
                                    ? 'bg-primary/10 border-2 border-primary text-primary font-bold rounded-full'
                                    : 'border-transparent',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'hover:bg-surface-elevated hover:border-surface-border hover:shadow-sm cursor-pointer',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                            onClick={() =>
                                !isDisabled &&
                                onDateSelect(new Date(year, 0, 1))
                            }
                            aria-label={`${year}`}
                            aria-pressed={isSelected || undefined}
                            aria-disabled={isDisabled}
                        >
                            {year}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export function DatePicker({
    label,
    value,
    defaultValue,
    onChange,
    helperText,
    error,
    disabled = false,
    readOnly = false,
    name,
    minDate,
    maxDate,
    shouldDisableDate,
    locale = typeof navigator !== 'undefined' ? navigator.language : 'en-US',
    placeholder = 'MM/DD/YYYY',
    fullWidth = false,
    size = 'md',
    views = ['day', 'month', 'year'],
    openTo = 'day',
    yearsOrder = 'asc',
    orientation = 'portrait',
    clearable = false,
    className = '',
}: DatePickerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [currentView, setCurrentView] = useState<DatePickerView>(openTo)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
    const [currentDecade, setCurrentDecade] = useState(
        Math.floor(new Date().getFullYear() / 10) * 10
    )

    // Handle controlled/uncontrolled state
    const [selectedDate, setSelectedDate] = useControllable(
        value || null,
        defaultValue || null,
        onChange
    )

    const inputId = useId(undefined, 'date-picker-input')
    const calendarId = useId(undefined, 'date-picker-calendar')
    const labelId = useId(undefined, 'date-picker-label')

    const inputRef = useRef<HTMLInputElement>(null)
    const calendarRef = useRef<HTMLDivElement>(null)
    const [position, setPosition] = useState({ x: 0, y: 0 })

    // Simple positioning function
    const updatePosition = useCallback(() => {
        if (!inputRef.current || !calendarRef.current) return

        const inputRect = inputRef.current.getBoundingClientRect()
        const calendarRect = calendarRef.current.getBoundingClientRect()

        // Position calendar below the input
        const x = inputRect.left
        const y = inputRect.bottom + 4 // 4px offset

        // Ensure calendar stays within viewport
        const maxX = window.innerWidth - calendarRect.width - 8
        const maxY = window.innerHeight - calendarRect.height - 8

        setPosition({
            x: Math.min(x, maxX),
            y: Math.min(y, maxY),
        })
    }, [])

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
            updatePosition()
        }
    }, [isOpen, updatePosition])

    // Handle scroll/resize
    useEffect(() => {
        if (!isOpen) return

        function handleUpdate() {
            updatePosition()
        }

        window.addEventListener('scroll', handleUpdate, true)
        window.addEventListener('resize', handleUpdate)
        return () => {
            window.removeEventListener('scroll', handleUpdate, true)
            window.removeEventListener('resize', handleUpdate)
        }
    }, [isOpen, updatePosition])

    // Format display value
    const displayValue = useMemo(() => {
        if (selectedDate) {
            return formatDate(selectedDate, locale)
        }
        return ''
    }, [selectedDate, locale])

    // Handle date selection
    const handleDateSelect = useCallback(
        (date: Date) => {
            setSelectedDate(date)

            // Navigate to next view if available
            const viewIndex = views.indexOf(currentView)
            if (viewIndex < views.length - 1) {
                setCurrentView(views[viewIndex + 1])
            } else {
                setIsOpen(false)
            }
        },
        [currentView, views, setSelectedDate]
    )

    // Handle month navigation
    const handleMonthChange = useCallback((month: Date) => {
        setCurrentMonth(month)
        setCurrentYear(month.getFullYear())
    }, [])

    // Handle year navigation
    const handleYearChange = useCallback(
        (year: number) => {
            setCurrentYear(year)
            setCurrentMonth(new Date(year, currentMonth.getMonth(), 1))
        },
        [currentMonth]
    )

    // Handle decade navigation
    const handleDecadeChange = useCallback((decade: number) => {
        setCurrentDecade(decade)
    }, [])

    // Handle clear
    const handleClear = useCallback(() => {
        setSelectedDate(null)
    }, [setSelectedDate])

    // Reset view states when opening
    useEffect(() => {
        if (isOpen && selectedDate) {
            setCurrentMonth(selectedDate)
            setCurrentYear(selectedDate.getFullYear())
            setCurrentDecade(Math.floor(selectedDate.getFullYear() / 10) * 10)
        } else if (isOpen) {
            const now = new Date()
            setCurrentMonth(now)
            setCurrentYear(now.getFullYear())
            setCurrentDecade(Math.floor(now.getFullYear() / 10) * 10)
        }
    }, [isOpen, selectedDate])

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
                    name={name}
                    value={displayValue}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    onClick={() => !disabled && !readOnly && setIsOpen(!isOpen)}
                    className={[
                        'w-full rounded-md border bg-input-bg text-foreground placeholder:text-muted-foreground',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        'transition-colors duration-fast',
                        error ? 'border-error' : 'border-input-border',
                        disabled || readOnly
                            ? 'cursor-not-allowed opacity-50'
                            : 'cursor-pointer',
                        selectedDate ? 'font-medium' : '',
                        classes.input,
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    aria-haspopup="dialog"
                    aria-describedby={
                        helperText || error
                            ? `${inputId}-description`
                            : undefined
                    }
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

                {/* Clear button */}
                {clearable && selectedDate && !disabled && !readOnly && (
                    <button
                        type="button"
                        onClick={handleClear}
                        className="absolute right-8 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-surface-elevated transition-colors"
                        aria-label="Clear date"
                    >
                        <svg
                            className="w-3 h-3 text-muted-foreground"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}
            </div>

            {(helperText || error) && (
                <div
                    id={`${inputId}-description`}
                    className={`mt-1 text-sm ${error ? 'text-error' : 'text-muted-foreground'}`}
                >
                    {error || helperText}
                </div>
            )}

            {/* Calendar popup */}
            {isOpen && (
                <div
                    ref={calendarRef}
                    style={{
                        position: 'fixed',
                        left: position.x,
                        top: position.y,
                        zIndex: 50,
                    }}
                >
                    <div
                        id={calendarId}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Choose date"
                        className={`rounded-lg border bg-surface shadow-lg border-input-border ${
                            orientation === 'landscape' ? 'flex' : ''
                        }`}
                    >
                        {currentView === 'day' && (
                            <DayView
                                currentMonth={currentMonth}
                                selectedDate={selectedDate}
                                minDate={minDate}
                                maxDate={maxDate}
                                shouldDisableDate={shouldDisableDate}
                                locale={locale}
                                onDateSelect={handleDateSelect}
                                onMonthChange={handleMonthChange}
                                size={size}
                            />
                        )}

                        {currentView === 'month' && (
                            <MonthView
                                currentYear={currentYear}
                                selectedDate={selectedDate}
                                minDate={minDate}
                                maxDate={maxDate}
                                locale={locale}
                                onDateSelect={handleDateSelect}
                                onYearChange={handleYearChange}
                                size={size}
                            />
                        )}

                        {currentView === 'year' && (
                            <YearView
                                currentDecade={currentDecade}
                                selectedDate={selectedDate}
                                minDate={minDate}
                                maxDate={maxDate}
                                yearsOrder={yearsOrder}
                                onDateSelect={handleDateSelect}
                                onDecadeChange={handleDecadeChange}
                                size={size}
                            />
                        )}

                        {/* View navigation */}
                        {views.length > 1 && (
                            <div className="flex justify-center p-2 border-t border-input-border gap-1">
                                {views.map((view) => (
                                    <button
                                        key={view}
                                        type="button"
                                        onClick={() => setCurrentView(view)}
                                        className={`px-3 py-1 text-xs rounded-md transition-all duration-fast font-medium ${
                                            currentView === view
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'hover:bg-surface-elevated text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {view.charAt(0).toUpperCase() +
                                            view.slice(1)}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export { DATE_PICKER_VIEWS, DATE_PICKER_SIZES, DATE_PICKER_ORIENTATIONS }
