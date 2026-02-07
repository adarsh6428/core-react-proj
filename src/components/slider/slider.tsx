import { useCallback, useEffect, useRef, useState } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export interface SliderProps {
    /** Single value or [min, max] for range */
    value?: number | [number, number]
    defaultValue?: number | [number, number]
    onChange?: (value: number | [number, number]) => void
    min?: number
    max?: number
    step?: number
    label?: string
    /** Show current value label above thumb */
    showValue?: boolean
    /** Format the displayed value */
    formatValue?: (value: number) => string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    orientation?: 'horizontal' | 'vertical'
    /** Show marks at regular intervals */
    marks?: boolean | number[]
    /** Custom mark labels */
    markLabels?: Record<number, string>
    /** Color variant */
    color?: 'primary' | 'secondary' | 'error' | 'success'
    /** Always show value label */
    valueLabelDisplay?: 'auto' | 'on' | 'off'
    className?: string
}

const sizeClasses = {
    horizontal: {
        sm: {
            track: 'h-1',
            thumb: 'h-4 w-4 -translate-y-1/2',
            valueLabel: 'text-xs -translate-y-8',
            mark: 'w-1 h-1 -translate-y-1/2',
        },
        md: {
            track: 'h-2',
            thumb: 'h-5 w-5 -translate-y-1/2',
            valueLabel: 'text-sm -translate-y-9',
            mark: 'w-1 h-1 -translate-y-1/2',
        },
        lg: {
            track: 'h-3',
            thumb: 'h-6 w-6 -translate-y-1/2',
            valueLabel: 'text-base -translate-y-10',
            mark: 'w-1.5 h-1.5 -translate-y-1/2',
        },
    },
    vertical: {
        sm: {
            track: 'w-1',
            thumb: 'w-4 h-4 -translate-x-1/2',
            valueLabel: 'text-xs translate-x-8',
            mark: 'w-1 h-1 -translate-x-1/2',
        },
        md: {
            track: 'w-2',
            thumb: 'w-5 h-5 -translate-x-1/2',
            valueLabel: 'text-sm translate-x-9',
            mark: 'w-1 h-1 -translate-x-1/2',
        },
        lg: {
            track: 'w-3',
            thumb: 'w-6 h-6 -translate-x-1/2',
            valueLabel: 'text-base translate-x-10',
            mark: 'w-1.5 h-1.5 -translate-x-1/2',
        },
    },
}

const colorClasses = {
    primary: {
        track: 'bg-primary/20',
        fill: 'bg-primary',
        thumb: 'border-primary ring-primary/20',
        mark: 'bg-primary/60',
    },
    secondary: {
        track: 'bg-secondary/20',
        fill: 'bg-secondary',
        thumb: 'border-secondary ring-secondary/20',
        mark: 'bg-secondary/60',
    },
    error: {
        track: 'bg-error/20',
        fill: 'bg-error',
        thumb: 'border-error ring-error/20',
        mark: 'bg-error/60',
    },
    success: {
        track: 'bg-success/20',
        fill: 'bg-success',
        thumb: 'border-success ring-success/20',
        mark: 'bg-success/60',
    },
}

function snapToStep(
    value: number,
    min: number,
    max: number,
    step: number
): number {
    const steps = Math.round((value - min) / step)
    const snapped = steps * step + min
    return Math.min(max, Math.max(min, snapped))
}

function getValueFromPosition(
    position: number,
    trackSize: number,
    min: number,
    max: number,
    step: number
): number {
    const percentage = Math.max(0, Math.min(1, position / trackSize))
    const rawValue = min + percentage * (max - min)
    return snapToStep(rawValue, min, max, step)
}

function getThumbPosition(value: number, min: number, max: number): number {
    return ((value - min) / (max - min)) * 100
}

export function Slider({
    value,
    defaultValue = 50,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue = false,
    formatValue = (v) => v.toString(),
    size = 'md',
    disabled = false,
    orientation = 'horizontal',
    marks = false,
    markLabels,
    color = 'primary',
    valueLabelDisplay = 'auto',
    className = '',
}: SliderProps) {
    const [current, setCurrent] = useControllable(value, defaultValue, onChange)

    const isRange = Array.isArray(current)
    const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null)
    const isDragging = activeThumb !== null

    const trackRef = useRef<HTMLDivElement>(null)
    const thumbRefs = useRef<(HTMLDivElement | null)[]>([])

    const labelId = useId(undefined, 'slider-label')
    const valueIds = [
        useId(undefined, 'slider-value-0'),
        useId(undefined, 'slider-value-1'),
    ]

    const classes = sizeClasses[orientation][size]
    const colors = colorClasses[color]

    // Generate marks
    const generateMarks = useCallback(() => {
        if (!marks) return []

        if (Array.isArray(marks)) {
            return marks.map((value) => ({
                value,
                position: getThumbPosition(value, min, max),
                label: markLabels?.[value],
            }))
        }

        // Generate regular marks
        const markCount = 5 // Default number of marks
        const stepSize = (max - min) / (markCount - 1)
        return Array.from({ length: markCount }, (_, i) => {
            const value = min + i * stepSize
            return {
                value,
                position: getThumbPosition(value, min, max),
                label: markLabels?.[value],
            }
        })
    }, [marks, min, max, markLabels])

    const marksArray = generateMarks()

    // Determine if value label should be shown
    const shouldShowValue =
        valueLabelDisplay === 'on' ||
        (valueLabelDisplay === 'auto' && (showValue || isDragging))

    // Handle keyboard navigation
    const handleKeyDown = useCallback(
        (thumbIndex: 0 | 1) => (event: React.KeyboardEvent) => {
            if (disabled) return

            const currentValue = isRange ? current[thumbIndex] : current
            let newValue: number | [number, number]

            switch (event.key) {
                case 'ArrowDown':
                case 'ArrowLeft':
                    event.preventDefault()
                    newValue = snapToStep(currentValue - step, min, max, step)
                    break
                case 'ArrowUp':
                case 'ArrowRight':
                    event.preventDefault()
                    newValue = snapToStep(currentValue + step, min, max, step)
                    break
                case 'Home':
                    event.preventDefault()
                    newValue = min
                    break
                case 'End':
                    event.preventDefault()
                    newValue = max
                    break
                case 'PageDown':
                    event.preventDefault()
                    newValue = snapToStep(
                        currentValue - step * 10,
                        min,
                        max,
                        step
                    )
                    break
                case 'PageUp':
                    event.preventDefault()
                    newValue = snapToStep(
                        currentValue + step * 10,
                        min,
                        max,
                        step
                    )
                    break
                default:
                    return
            }

            if (isRange) {
                const newRange = [...current] as [number, number]
                newRange[thumbIndex] = newValue as number

                // Ensure thumbs don't cross
                if (thumbIndex === 0) {
                    newRange[0] = Math.min(newRange[0], newRange[1])
                } else {
                    newRange[1] = Math.max(newRange[0], newRange[1])
                }

                setCurrent(newRange)
            } else {
                setCurrent(newValue)
            }
        },
        [current, disabled, isRange, min, max, step, setCurrent]
    )

    // Handle pointer/touch interaction
    const handlePointerDown = useCallback(
        (thumbIndex: 0 | 1 | null) => (event: React.PointerEvent) => {
            if (disabled) return

            event.preventDefault()
            setActiveThumb(thumbIndex)

            const thumb =
                thumbIndex !== null
                    ? thumbRefs.current[thumbIndex]
                    : event.currentTarget
            thumb?.setPointerCapture(event.pointerId)
        },
        [disabled]
    )

    // Handle dragging
    useEffect(() => {
        if (!isDragging || !trackRef.current) return

        function handlePointerMove(event: PointerEvent) {
            if (!trackRef.current) return

            const rect = trackRef.current.getBoundingClientRect()
            let position: number

            if (orientation === 'horizontal') {
                position = event.clientX - rect.left
            } else {
                position = rect.bottom - event.clientY
            }

            const newValue = getValueFromPosition(
                position,
                rect.width || rect.height,
                min,
                max,
                step
            )

            if (isRange) {
                if (activeThumb === 0) {
                    const newRange = [
                        newValue,
                        (current as [number, number])[1],
                    ] as [number, number]
                    newRange[0] = Math.min(newRange[0], newRange[1])
                    setCurrent(newRange)
                } else {
                    const newRange = [
                        (current as [number, number])[0],
                        newValue,
                    ] as [number, number]
                    newRange[1] = Math.max(newRange[0], newRange[1])
                    setCurrent(newRange)
                }
            } else {
                setCurrent(newValue)
            }
        }

        function handlePointerUp() {
            setActiveThumb(null)
        }

        document.addEventListener('pointermove', handlePointerMove)
        document.addEventListener('pointerup', handlePointerUp)

        return () => {
            document.removeEventListener('pointermove', handlePointerMove)
            document.removeEventListener('pointerup', handlePointerUp)
        }
    }, [
        isDragging,
        activeThumb,
        orientation,
        isRange,
        current,
        min,
        max,
        step,
        setCurrent,
    ])

    // Handle track click (move nearest thumb)
    const handleTrackClick = useCallback(
        (event: React.MouseEvent) => {
            if (disabled || !trackRef.current) return

            const rect = trackRef.current.getBoundingClientRect()
            let position: number

            if (orientation === 'horizontal') {
                position = event.clientX - rect.left
            } else {
                position = rect.bottom - event.clientY
            }

            const clickedValue = getValueFromPosition(
                position,
                rect.width || rect.height,
                min,
                max,
                step
            )

            if (isRange) {
                const [minVal, maxVal] = current as [number, number]
                const distanceToMin = Math.abs(clickedValue - minVal)
                const distanceToMax = Math.abs(clickedValue - maxVal)

                const thumbIndex = distanceToMin <= distanceToMax ? 0 : 1
                const newRange = [...current] as [number, number]
                newRange[thumbIndex] = clickedValue

                if (thumbIndex === 0) {
                    newRange[0] = Math.min(newRange[0], newRange[1])
                } else {
                    newRange[1] = Math.max(newRange[0], newRange[1])
                }

                setCurrent(newRange)
                setActiveThumb(thumbIndex)
            } else {
                setCurrent(clickedValue)
                setActiveThumb(0)
            }
        },
        [current, disabled, isRange, min, max, step, orientation, setCurrent]
    )

    // Calculate positions
    const getFillStyle = (): React.CSSProperties => {
        if (orientation === 'horizontal') {
            if (isRange) {
                const [minVal, maxVal] = current as [number, number]
                const left = getThumbPosition(minVal, min, max)
                const width = getThumbPosition(maxVal, min, max) - left
                return { left: `${left}%`, width: `${width}%` }
            } else {
                const width = getThumbPosition(current as number, min, max)
                return { width: `${width}%` }
            }
        } else {
            if (isRange) {
                const [minVal, maxVal] = current as [number, number]
                const bottom = getThumbPosition(minVal, min, max)
                const height = getThumbPosition(maxVal, min, max) - bottom
                return { bottom: `${bottom}%`, height: `${height}%` }
            } else {
                const height = getThumbPosition(current as number, min, max)
                return { height: `${height}%` }
            }
        }
    }

    const renderThumb = (
        thumbIndex: 0 | 1,
        value: number,
        position: number
    ) => {
        const isActive = activeThumb === thumbIndex
        const positionStyle =
            orientation === 'horizontal'
                ? { left: `${position}%` }
                : { bottom: `${position}%` }

        return (
            <div
                key={thumbIndex}
                ref={(el) => {
                    thumbRefs.current[thumbIndex] = el
                }}
                id={valueIds[thumbIndex]}
                role="slider"
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value}
                aria-valuetext={formatValue(value)}
                aria-orientation={orientation}
                aria-disabled={disabled || undefined}
                aria-label={
                    isRange
                        ? thumbIndex === 0
                            ? 'Minimum value'
                            : 'Maximum value'
                        : label
                }
                tabIndex={disabled ? -1 : 0}
                className={[
                    'absolute rounded-full border-2 bg-background shadow-sm',
                    'transition-all duration-fast',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    'hover:scale-110',
                    disabled
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-grab active:cursor-grabbing',
                    isActive ? 'scale-125' : '',
                    colors.thumb,
                    classes.thumb,
                ].join(' ')}
                style={positionStyle}
                onKeyDown={handleKeyDown(thumbIndex)}
                onPointerDown={handlePointerDown(thumbIndex)}
            >
                {shouldShowValue && (
                    <div
                        className={[
                            'absolute whitespace-nowrap text-foreground font-medium',
                            classes.valueLabel,
                            orientation === 'horizontal'
                                ? 'left-1/2 -translate-x-1/2'
                                : 'top-1/2 -translate-y-1/2',
                        ].join(' ')}
                    >
                        {formatValue(value)}
                    </div>
                )}
            </div>
        )
    }

    return (
        <div
            className={[
                'relative',
                orientation === 'horizontal' ? 'w-full' : 'h-full',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            {label && (
                <label
                    id={labelId}
                    className="block mb-2 text-sm font-medium text-foreground"
                >
                    {label}
                </label>
            )}

            <div
                ref={trackRef}
                className={[
                    'relative rounded-full',
                    orientation === 'horizontal' ? 'w-full' : 'h-full',
                    colors.track,
                    classes.track,
                    disabled
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer',
                ].join(' ')}
                onClick={handleTrackClick}
                aria-hidden="true"
            >
                {/* Fill/progress */}
                <div
                    className={[
                        'absolute rounded-full',
                        orientation === 'horizontal'
                            ? 'top-1/2 -translate-y-1/2'
                            : 'left-1/2 -translate-x-1/2',
                        orientation === 'horizontal' ? 'h-full' : 'w-full',
                        colors.fill,
                    ].join(' ')}
                    style={getFillStyle()}
                />

                {/* Thumbs */}
                {isRange ? (
                    <>
                        {renderThumb(
                            0,
                            (current as [number, number])[0],
                            getThumbPosition(
                                (current as [number, number])[0],
                                min,
                                max
                            )
                        )}
                        {renderThumb(
                            1,
                            (current as [number, number])[1],
                            getThumbPosition(
                                (current as [number, number])[1],
                                min,
                                max
                            )
                        )}
                    </>
                ) : (
                    renderThumb(
                        0,
                        current as number,
                        getThumbPosition(current as number, min, max)
                    )
                )}

                {/* Marks */}
                {marksArray.map((mark, index) => (
                    <div
                        key={index}
                        className={[
                            'absolute rounded-full',
                            colors.mark,
                            classes.mark,
                            orientation === 'horizontal'
                                ? 'top-1/2 -translate-y-1/2'
                                : 'left-1/2 -translate-x-1/2',
                        ].join(' ')}
                        style={
                            orientation === 'horizontal'
                                ? { left: `${mark.position}%` }
                                : { bottom: `${mark.position}%` }
                        }
                    >
                        {mark.label && (
                            <div
                                className={[
                                    'absolute text-xs text-muted-foreground whitespace-nowrap',
                                    orientation === 'horizontal'
                                        ? 'top-full mt-1 left-1/2 -translate-x-1/2'
                                        : 'right-full mr-1 top-1/2 -translate-y-1/2',
                                ].join(' ')}
                            >
                                {mark.label}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
