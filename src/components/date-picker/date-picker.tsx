import { useState, useCallback, useMemo, useRef, useEffect } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import { useId } from '@/hooks/use-id'

export type DatePickerView = 'day' | 'month' | 'year'
export type DatePickerOrientation = 'portrait' | 'landscape'

export interface DatePickerProps {
    /** The selected date value */
    value?: Date | null
    /** The default selected date when uncontrolled */
    defaultValue?: Date | null
    /** Callback when date changes */
    onChange?: (date: Date | null) => void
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
    /** Base ID for aria associations */
    id?: string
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

/** Returns 0 for Sunday-start locales (en-US), 1 for Monday-start */
function getFirstDayOfWeek(locale: string): number {
    return new Intl.DateTimeFormat(locale, { weekday: 'long' })
        .format(new Date(2021, 0, 3)) // Jan 3, 2021 = Sunday
        .toLowerCase() === 'sunday'
        ? 0
        : 1
}

function startOfWeek(date: Date, locale: string): Date {
    const result = new Date(date)
    const day = result.getDay()
    const firstDayOfWeek = getFirstDayOfWeek(locale)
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
        const firstDay = getFirstDayOfWeek(locale)
        for (let i = 0; i < 7; i++) {
            // Jan 3, 2021 = Sunday; offset by firstDay so headers match calendar grid
            const date = new Date(2021, 0, 3 + firstDay + i)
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
        <div className={`p-4 ${classes.calendar}`}>
            {/* Month header */}
            <div className="flex items-center justify-between mb-5">
                <button
                    type="button"
                    onClick={() => onMonthChange(addMonths(currentMonth, -1))}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Previous month"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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

                <div className="font-semibold text-foreground text-center flex-1">
                    {formatMonth(currentMonth, locale)}
                </div>

                <button
                    type="button"
                    onClick={() => onMonthChange(addMonths(currentMonth, 1))}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Next month"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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
            <div className="grid grid-cols-7 gap-2 mb-2">
                {weekDays.map((day) => (
                    <div
                        key={day}
                        className="text-center text-xs font-semibold text-muted-foreground p-2"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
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
                                'rounded-md border transition-all duration-fast font-medium',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isCurrentMonth
                                    ? 'text-foreground'
                                    : 'text-muted-foreground/40',
                                isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-sm'
                                    : isToday && !isSelected
                                      ? 'border-primary/50 bg-primary/5 font-semibold'
                                      : 'border-transparent hover:bg-surface-elevated hover:border-input-border/30',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-40'
                                    : isCurrentMonth
                                      ? 'cursor-pointer'
                                      : 'cursor-default',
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
        <div className={`p-4 ${classes.calendar}`}>
            {/* Year header */}
            <div className="flex items-center justify-between mb-5">
                <button
                    type="button"
                    onClick={() => onYearChange(currentYear - 1)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Previous year"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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

                <div className="font-semibold text-foreground text-center flex-1">
                    {currentYear}
                </div>

                <button
                    type="button"
                    onClick={() => onYearChange(currentYear + 1)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Next year"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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
            <div className="grid grid-cols-3 gap-3">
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
                                'rounded-md border transition-all duration-fast font-medium',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-sm'
                                    : 'border-transparent hover:bg-surface-elevated hover:border-input-border/30',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-40'
                                    : 'cursor-pointer',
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
        <div className={`p-4 ${classes.calendar}`}>
            {/* Decade header */}
            <div className="flex items-center justify-between mb-5">
                <button
                    type="button"
                    onClick={() => onDecadeChange(currentDecade - 10)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Previous decade"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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

                <div className="font-semibold text-foreground text-center flex-1">
                    {yearsOrder === 'desc' ? years[years.length - 1] : years[0]}{' '}
                    -{' '}
                    {yearsOrder === 'desc' ? years[0] : years[years.length - 1]}
                </div>

                <button
                    type="button"
                    onClick={() => onDecadeChange(currentDecade + 10)}
                    className="p-2 rounded-md hover:bg-surface-elevated transition-all duration-fast hover:shadow-sm border border-transparent hover:border-input-border/30"
                    aria-label="Next decade"
                >
                    <svg
                        className="w-5 h-5 text-foreground"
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
            <div className="grid grid-cols-2 gap-3">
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
                                'rounded-md border transition-all duration-fast font-medium',
                                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                                isSelected
                                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-sm'
                                    : 'border-transparent hover:bg-surface-elevated hover:border-input-border/30',
                                isDisabled
                                    ? 'cursor-not-allowed opacity-40'
                                    : 'cursor-pointer',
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
    value,
    defaultValue,
    onChange,
    disabled = false,
    readOnly = false,
    name,
    minDate,
    maxDate,
    shouldDisableDate,
    locale = typeof navigator !== 'undefined' ? navigator.language : 'en-US',
    placeholder = 'MM/DD/YYYY',
    size = 'md',
    views = ['day', 'month', 'year'],
    openTo = 'day',
    yearsOrder = 'asc',
    orientation = 'portrait',
    clearable = false,
    className = '',
    id: explicitId,
    'aria-invalid': ariaInvalid,
    ...rest
}: DatePickerProps & { 'aria-invalid'?: boolean | 'true' | 'false' }) {
    const [isOpen, setIsOpen] = useState(false)
    const [currentView, setCurrentView] = useState<DatePickerView>(openTo)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear())
    const [currentDecade, setCurrentDecade] = useState(
        Math.floor(new Date().getFullYear() / 10) * 10
    )

    // Handle controlled/uncontrolled state
    const [selectedDate, setSelectedDate] = useControllable(
        value,
        defaultValue ?? null,
        onChange
    )

    const inputId = useId(explicitId, 'date-picker')
    const calendarId = useId(undefined, 'date-picker-calendar')

    const hasError =
        ariaInvalid != null && ariaInvalid !== false && ariaInvalid !== 'false'

    const inputRef = useRef<HTMLInputElement>(null)
    const calendarRef = useRef<HTMLDivElement>(null)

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

    // Handle click outside to close calendar
    useEffect(() => {
        if (!isOpen) return

        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node
            if (
                calendarRef.current &&
                !calendarRef.current.contains(target) &&
                inputRef.current &&
                !inputRef.current.contains(target)
            ) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () =>
            document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen])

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

            // Update calendar navigation state for the next view
            setCurrentMonth(date)
            setCurrentYear(date.getFullYear())
            setCurrentDecade(Math.floor(date.getFullYear() / 10) * 10)

            // Navigate to next finer view in hierarchy: year → month → day → close
            const hierarchy: DatePickerView[] = ['year', 'month', 'day']
            const currentIdx = hierarchy.indexOf(currentView)
            const finerViews = hierarchy.slice(currentIdx + 1)
            const nextView = finerViews.find((v) => views.includes(v))

            if (nextView) {
                setCurrentView(nextView)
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
        if (!isOpen) return
        setCurrentView(openTo)
        const refDate = selectedDate ?? new Date()
        setCurrentMonth(refDate)
        setCurrentYear(refDate.getFullYear())
        setCurrentDecade(Math.floor(refDate.getFullYear() / 10) * 10)
        // Only reset when opening, not when selectedDate changes mid-interaction
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen])

    const classes = sizeClasses[size]

    return (
        <div className={`relative w-full ${className}`}>
            <div className="relative w-full">
                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    name={name}
                    value={displayValue}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly
                    onClick={() => !disabled && !readOnly && setIsOpen(!isOpen)}
                    className={[
                        'w-full rounded-md border bg-input-bg text-foreground placeholder:text-muted-foreground',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        'transition-all duration-fast',
                        hasError ? 'border-error' : 'border-input-border',
                        disabled || readOnly
                            ? 'cursor-not-allowed opacity-50'
                            : 'cursor-pointer hover:border-input-border/80',
                        selectedDate ? 'font-medium' : '',
                        classes.input,
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    aria-haspopup="dialog"
                    aria-invalid={ariaInvalid}
                    {...rest}
                />

                {/* Clear button */}
                {clearable && selectedDate && !disabled && !readOnly && (
                    <button
                        type="button"
                        onClick={handleClear}
                        className="absolute right-8 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-surface-elevated transition-colors hover:text-foreground"
                        aria-label="Clear date"
                    >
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
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                )}

                {/* Calendar icon */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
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
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
            </div>

            {/* Calendar popup */}
            {isOpen && (
                <div
                    ref={calendarRef}
                    id={calendarId}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Choose date"
                    className={[
                        'absolute left-0 z-50 mt-2 rounded-lg border bg-surface shadow-lg border-input-border',
                        'overflow-hidden',
                        orientation === 'landscape'
                            ? 'flex flex-row'
                            : 'flex flex-col',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                    style={{
                        top: '100%',
                        minWidth: '320px',
                        maxWidth: '500px',
                    }}
                >
                    <div
                        className={[
                            'flex-1',
                            orientation === 'landscape' ? 'min-w-[320px]' : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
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
                    </div>

                    {/* View navigation */}
                    {views.length > 1 && (
                        <div
                            className={[
                                'flex gap-2 p-3 border-input-border',
                                orientation === 'landscape'
                                    ? 'flex-col border-l'
                                    : 'flex-row border-t',
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            {views.map((view) => (
                                <button
                                    key={view}
                                    type="button"
                                    onClick={() => setCurrentView(view)}
                                    className={[
                                        'px-3 py-2 text-xs font-medium rounded-md',
                                        'transition-all duration-fast whitespace-nowrap',
                                        orientation === 'landscape'
                                            ? 'w-full text-center'
                                            : '',
                                        currentView === view
                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                            : 'hover:bg-surface-elevated text-muted-foreground hover:text-foreground border border-input-border',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                >
                                    {view.charAt(0).toUpperCase() +
                                        view.slice(1)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export { DATE_PICKER_VIEWS, DATE_PICKER_SIZES, DATE_PICKER_ORIENTATIONS }
