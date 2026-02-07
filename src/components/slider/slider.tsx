import { useCallback, useMemo, useRef, useState } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export interface SliderProps {
    /** Ref to the root element */
    ref?: React.Ref<HTMLDivElement>
    /** Single value or [min, max] for range */
    value?: number | [number, number]
    defaultValue?: number | [number, number]
    onChange?: (value: number | [number, number]) => void
    /** Fires only on pointerup / keyboard commit */
    onChangeCommitted?: (value: number | [number, number]) => void
    min?: number
    max?: number
    step?: number
    label?: string
    /** Format the displayed value */
    formatValue?: (value: number) => string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    orientation?: 'horizontal' | 'vertical'
    /** true = marks at every step, number[] = marks at specific values */
    marks?: boolean | number[]
    /** Custom mark labels */
    markLabels?: Record<number, string>
    /** Color variant */
    color?: 'primary' | 'secondary' | 'error' | 'success'
    /** Value label display mode */
    valueLabelDisplay?: 'auto' | 'on' | 'off'
    /** Track mode: normal, inverted, or false (no track fill) */
    track?: 'normal' | 'inverted' | false
    /** Minimum distance between range thumbs */
    minDistance?: number
    /** Allow range thumbs to swap when crossing */
    disableSwap?: boolean
    className?: string
}

const sizeConfig = {
    sm: { track: 4, thumb: 16, halo: 40 },
    md: { track: 6, thumb: 20, halo: 44 },
    lg: { track: 8, thumb: 24, halo: 48 },
} as const

const colorClasses = {
    primary: {
        track: 'bg-primary/20',
        fill: 'bg-primary',
        thumb: 'bg-primary',
        halo: 'bg-primary/10',
        haloActive: 'bg-primary/20',
        valueLabelBg: 'bg-primary',
        valueLabelText: 'text-background',
        mark: 'bg-primary/40',
        markActive: 'bg-background',
    },
    secondary: {
        track: 'bg-muted-foreground/20',
        fill: 'bg-muted-foreground',
        thumb: 'bg-muted-foreground',
        halo: 'bg-muted-foreground/10',
        haloActive: 'bg-muted-foreground/20',
        valueLabelBg: 'bg-muted-foreground',
        valueLabelText: 'text-background',
        mark: 'bg-muted-foreground/40',
        markActive: 'bg-background',
    },
    error: {
        track: 'bg-error/20',
        fill: 'bg-error',
        thumb: 'bg-error',
        halo: 'bg-error/10',
        haloActive: 'bg-error/20',
        valueLabelBg: 'bg-error',
        valueLabelText: 'text-error-foreground',
        mark: 'bg-error/40',
        markActive: 'bg-background',
    },
    success: {
        track: 'bg-success/20',
        fill: 'bg-success',
        thumb: 'bg-success',
        halo: 'bg-success/10',
        haloActive: 'bg-success/20',
        valueLabelBg: 'bg-success',
        valueLabelText: 'text-success-foreground',
        mark: 'bg-success/40',
        markActive: 'bg-background',
    },
}

function snapToStep(
    value: number,
    min: number,
    max: number,
    step: number
): number {
    const snapped = Math.round((value - min) / step) * step + min
    // Fix floating-point precision
    const decimals = (step.toString().split('.')[1] || '').length
    const fixed = parseFloat(snapped.toFixed(decimals))
    return Math.min(max, Math.max(min, fixed))
}

function toPercent(value: number, min: number, max: number): number {
    return ((value - min) / (max - min)) * 100
}

function valueFromPointer(
    event: PointerEvent | React.PointerEvent,
    trackEl: HTMLDivElement,
    orientation: 'horizontal' | 'vertical',
    min: number,
    max: number,
    step: number
): number {
    const rect = trackEl.getBoundingClientRect()
    const trackSize = orientation === 'horizontal' ? rect.width : rect.height
    const pos =
        orientation === 'horizontal'
            ? event.clientX - rect.left
            : rect.bottom - event.clientY
    const ratio = Math.max(0, Math.min(1, pos / trackSize))
    return snapToStep(min + ratio * (max - min), min, max, step)
}

export function Slider({
    ref,
    value,
    defaultValue = 50,
    onChange,
    onChangeCommitted,
    min = 0,
    max = 100,
    step = 1,
    label,
    formatValue = (v) => v.toString(),
    size = 'md',
    disabled = false,
    orientation = 'horizontal',
    marks = false,
    markLabels,
    color = 'primary',
    valueLabelDisplay = 'off',
    track = 'normal',
    minDistance = 0,
    disableSwap = false,
    className = '',
}: SliderProps) {
    const [current, setCurrent] = useControllable(value, defaultValue, onChange)
    const isRange = Array.isArray(current)
    const [activeThumb, setActiveThumb] = useState<0 | 1 | null>(null)
    const [hoveredThumb, setHoveredThumb] = useState<0 | 1 | null>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    // Ref to read latest value inside pointer listeners without stale closures
    const currentRef = useRef(current)
    currentRef.current = current

    const labelId = useId(undefined, 'slider-label')
    const isHorizontal = orientation === 'horizontal'

    const cfg = sizeConfig[size]
    const colors = colorClasses[color]

    // Generate mark positions
    const marksArray = useMemo(() => {
        if (!marks) return []
        if (Array.isArray(marks)) {
            return marks.map((v) => ({
                value: v,
                pct: toPercent(v, min, max),
                label: markLabels?.[v],
            }))
        }
        // marks === true: one mark per step
        const count = Math.round((max - min) / step) + 1
        // Cap at 100 marks to avoid DOM bloat
        if (count > 100) return []
        return Array.from({ length: count }, (_, i) => {
            const v = snapToStep(min + i * step, min, max, step)
            return {
                value: v,
                pct: toPercent(v, min, max),
                label: markLabels?.[v],
            }
        })
    }, [marks, min, max, step, markLabels])

    // Is a mark inside the filled region?
    const isMarkActive = useCallback(
        (markValue: number) => {
            if (track === false) return false
            if (isRange) {
                const [lo, hi] = current as [number, number]
                return track === 'inverted'
                    ? markValue < lo || markValue > hi
                    : markValue >= lo && markValue <= hi
            }
            return track === 'inverted'
                ? markValue > (current as number)
                : markValue <= (current as number)
        },
        [current, isRange, track]
    )

    // Resolve value update for range, enforcing minDistance and disableSwap
    const updateRange = useCallback(
        (thumbIdx: 0 | 1, newVal: number): [number, number] => {
            const [lo, hi] = current as [number, number]
            const next = [lo, hi] as [number, number]
            next[thumbIdx] = newVal

            if (minDistance > 0) {
                if (thumbIdx === 0 && next[0] > next[1] - minDistance) {
                    next[0] = next[1] - minDistance
                } else if (thumbIdx === 1 && next[1] < next[0] + minDistance) {
                    next[1] = next[0] + minDistance
                }
            }

            if (disableSwap) {
                if (thumbIdx === 0) next[0] = Math.min(next[0], next[1])
                else next[1] = Math.max(next[0], next[1])
            }

            next[0] = Math.max(min, next[0])
            next[1] = Math.min(max, next[1])
            return next
        },
        [current, min, max, minDistance, disableSwap]
    )

    // Keyboard handler
    const handleKeyDown = useCallback(
        (thumbIdx: 0 | 1) => (e: React.KeyboardEvent) => {
            if (disabled) return
            const val = isRange
                ? (current as [number, number])[thumbIdx]
                : (current as number)
            let next: number

            switch (e.key) {
                case 'ArrowLeft':
                case 'ArrowDown':
                    e.preventDefault()
                    next = snapToStep(val - step, min, max, step)
                    break
                case 'ArrowRight':
                case 'ArrowUp':
                    e.preventDefault()
                    next = snapToStep(val + step, min, max, step)
                    break
                case 'PageDown':
                    e.preventDefault()
                    next = snapToStep(val - step * 10, min, max, step)
                    break
                case 'PageUp':
                    e.preventDefault()
                    next = snapToStep(val + step * 10, min, max, step)
                    break
                case 'Home':
                    e.preventDefault()
                    next = min
                    break
                case 'End':
                    e.preventDefault()
                    next = max
                    break
                default:
                    return
            }

            const result = isRange ? updateRange(thumbIdx, next) : next
            setCurrent(result)
            onChangeCommitted?.(result)
        },
        [
            current,
            disabled,
            isRange,
            min,
            max,
            step,
            setCurrent,
            updateRange,
            onChangeCommitted,
        ]
    )

    // Pointer down on track or thumb — unified handler
    const handlePointerDown = useCallback(
        (e: React.PointerEvent) => {
            if (disabled || !trackRef.current) return
            e.preventDefault()

            const newVal = valueFromPointer(
                e,
                trackRef.current,
                orientation,
                min,
                max,
                step
            )

            // Determine which thumb to move
            let thumbIdx: 0 | 1 = 0
            if (isRange) {
                const [lo, hi] = current as [number, number]
                const dLo = Math.abs(newVal - lo)
                const dHi = Math.abs(newVal - hi)
                thumbIdx = dLo <= dHi ? 0 : 1
            }

            const result = isRange ? updateRange(thumbIdx, newVal) : newVal
            setCurrent(result)
            setActiveThumb(thumbIdx)

            // Attach move/up on document for the drag
            const onMove = (ev: PointerEvent) => {
                if (!trackRef.current) return
                const v = valueFromPointer(
                    ev,
                    trackRef.current,
                    orientation,
                    min,
                    max,
                    step
                )
                if (isRange) {
                    const arr = currentRef.current as [number, number]
                    const updated = [...arr] as [number, number]
                    updated[thumbIdx] = v
                    if (minDistance > 0) {
                        if (
                            thumbIdx === 0 &&
                            updated[0] > updated[1] - minDistance
                        )
                            updated[0] = updated[1] - minDistance
                        else if (
                            thumbIdx === 1 &&
                            updated[1] < updated[0] + minDistance
                        )
                            updated[1] = updated[0] + minDistance
                    }
                    if (disableSwap) {
                        if (thumbIdx === 0)
                            updated[0] = Math.min(updated[0], updated[1])
                        else updated[1] = Math.max(updated[0], updated[1])
                    }
                    updated[0] = Math.max(min, updated[0])
                    updated[1] = Math.min(max, updated[1])
                    setCurrent(updated)
                } else {
                    setCurrent(v)
                }
            }

            const onUp = () => {
                document.removeEventListener('pointermove', onMove)
                document.removeEventListener('pointerup', onUp)
                setActiveThumb(null)
                if (onChangeCommitted) {
                    const latest = currentRef.current
                    onChangeCommitted(latest)
                }
            }

            document.addEventListener('pointermove', onMove)
            document.addEventListener('pointerup', onUp)
        },
        [
            disabled,
            orientation,
            min,
            max,
            step,
            isRange,
            current,
            setCurrent,
            updateRange,
            minDistance,
            disableSwap,
            onChangeCommitted,
        ]
    )

    // Fill style
    const fillStyle = useMemo((): React.CSSProperties => {
        if (track === false) return { display: 'none' }
        if (isHorizontal) {
            if (isRange) {
                const [lo, hi] = current as [number, number]
                if (track === 'inverted') {
                    // Two fills: 0→lo and hi→100 — we approximate with a gradient
                    return { left: '0%', width: '100%', opacity: 0 }
                }
                const left = toPercent(lo, min, max)
                const width = toPercent(hi, min, max) - left
                return { left: `${left}%`, width: `${width}%` }
            }
            const pct = toPercent(current as number, min, max)
            if (track === 'inverted') {
                return { left: `${pct}%`, width: `${100 - pct}%` }
            }
            return { left: '0%', width: `${pct}%` }
        }
        // Vertical
        if (isRange) {
            const [lo, hi] = current as [number, number]
            if (track === 'inverted') {
                return { bottom: '0%', height: '100%', opacity: 0 }
            }
            const bottom = toPercent(lo, min, max)
            const height = toPercent(hi, min, max) - bottom
            return { bottom: `${bottom}%`, height: `${height}%` }
        }
        const pct = toPercent(current as number, min, max)
        if (track === 'inverted') {
            return { bottom: `${pct}%`, height: `${100 - pct}%` }
        }
        return { bottom: '0%', height: `${pct}%` }
    }, [current, isRange, isHorizontal, min, max, track])

    // Should show value label for a thumb?
    const showLabel = (thumbIdx: 0 | 1) =>
        valueLabelDisplay === 'on' ||
        (valueLabelDisplay === 'auto' &&
            (activeThumb === thumbIdx || hoveredThumb === thumbIdx))

    // Render a single thumb
    const renderThumb = (thumbIdx: 0 | 1, val: number) => {
        const pct = toPercent(val, min, max)
        const isActive = activeThumb === thumbIdx
        const isHovered = hoveredThumb === thumbIdx

        const posStyle: React.CSSProperties = isHorizontal
            ? {
                  left: `${pct}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
              }
            : {
                  bottom: `${pct}%`,
                  left: '50%',
                  transform: 'translate(-50%, 50%)',
              }

        return (
            <div
                key={thumbIdx}
                role="slider"
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={val}
                aria-valuetext={formatValue(val)}
                aria-orientation={orientation}
                aria-disabled={disabled || undefined}
                aria-label={
                    isRange
                        ? thumbIdx === 0
                            ? 'Minimum value'
                            : 'Maximum value'
                        : label
                }
                tabIndex={disabled ? -1 : 0}
                className={[
                    'absolute z-10 rounded-full shadow-md',
                    'motion-safe:transition-shadow motion-safe:duration-150',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    disabled
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-grab active:cursor-grabbing',
                    colors.thumb,
                ].join(' ')}
                style={{
                    ...posStyle,
                    width: cfg.thumb,
                    height: cfg.thumb,
                }}
                onKeyDown={handleKeyDown(thumbIdx)}
                onMouseEnter={() => !disabled && setHoveredThumb(thumbIdx)}
                onMouseLeave={() => setHoveredThumb(null)}
            >
                {/* Hover/active halo */}
                {!disabled && (isActive || isHovered) && (
                    <div
                        className={[
                            'absolute rounded-full -translate-x-1/2 -translate-y-1/2',
                            'left-1/2 top-1/2',
                            'motion-safe:transition-all motion-safe:duration-150',
                            isActive ? colors.haloActive : colors.halo,
                        ].join(' ')}
                        style={{ width: cfg.halo, height: cfg.halo }}
                    />
                )}

                {/* Value label tooltip */}
                {showLabel(thumbIdx) && (
                    <div
                        className={[
                            'absolute pointer-events-none',
                            isHorizontal
                                ? 'bottom-full left-1/2 -translate-x-1/2 mb-2'
                                : 'right-full top-1/2 -translate-y-1/2 mr-2',
                        ].join(' ')}
                    >
                        <div
                            className={[
                                'relative px-2 py-1 rounded-sm text-xs font-medium whitespace-nowrap',
                                colors.valueLabelBg,
                                colors.valueLabelText,
                            ].join(' ')}
                        >
                            {formatValue(val)}
                            {/* Arrow */}
                            <div
                                className={[
                                    'absolute w-2 h-2 rotate-45',
                                    colors.valueLabelBg,
                                    isHorizontal
                                        ? 'left-1/2 -translate-x-1/2 -bottom-1'
                                        : 'top-1/2 -translate-y-1/2 -right-1',
                                ].join(' ')}
                            />
                        </div>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div
            ref={ref}
            className={[
                'relative select-none',
                isHorizontal ? 'w-full' : 'h-full',
                disabled ? 'opacity-60' : '',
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

            {/* Track container — adds padding so thumbs don't clip */}
            <div
                className={[
                    'relative',
                    isHorizontal ? `w-full py-2` : `h-full px-2`,
                ].join(' ')}
                style={
                    isHorizontal
                        ? {
                              paddingTop: cfg.halo / 2,
                              paddingBottom: cfg.halo / 2,
                          }
                        : {
                              paddingLeft: cfg.halo / 2,
                              paddingRight: cfg.halo / 2,
                          }
                }
            >
                {/* Track rail */}
                <div
                    ref={trackRef}
                    className={[
                        'relative rounded-full',
                        colors.track,
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                    ].join(' ')}
                    style={
                        isHorizontal
                            ? { width: '100%', height: cfg.track }
                            : { height: '100%', width: cfg.track }
                    }
                    onPointerDown={handlePointerDown}
                >
                    {/* Fill */}
                    {track !== false && (
                        <div
                            className={[
                                'absolute rounded-full',
                                isHorizontal ? 'top-0 h-full' : 'left-0 w-full',
                                colors.fill,
                            ].join(' ')}
                            style={fillStyle}
                        />
                    )}

                    {/* Inverted range: two fill segments */}
                    {track === 'inverted' &&
                        isRange &&
                        (() => {
                            const [lo, hi] = current as [number, number]
                            const pLo = toPercent(lo, min, max)
                            const pHi = toPercent(hi, min, max)
                            return (
                                <>
                                    <div
                                        className={[
                                            'absolute rounded-full',
                                            isHorizontal
                                                ? 'top-0 h-full'
                                                : 'left-0 w-full',
                                            colors.fill,
                                        ].join(' ')}
                                        style={
                                            isHorizontal
                                                ? {
                                                      left: '0%',
                                                      width: `${pLo}%`,
                                                  }
                                                : {
                                                      bottom: '0%',
                                                      height: `${pLo}%`,
                                                  }
                                        }
                                    />
                                    <div
                                        className={[
                                            'absolute rounded-full',
                                            isHorizontal
                                                ? 'top-0 h-full'
                                                : 'left-0 w-full',
                                            colors.fill,
                                        ].join(' ')}
                                        style={
                                            isHorizontal
                                                ? {
                                                      left: `${pHi}%`,
                                                      width: `${100 - pHi}%`,
                                                  }
                                                : {
                                                      bottom: `${pHi}%`,
                                                      height: `${100 - pHi}%`,
                                                  }
                                        }
                                    />
                                </>
                            )
                        })()}

                    {/* Marks */}
                    {marksArray.map((mark, i) => (
                        <div
                            key={i}
                            className="absolute"
                            style={
                                isHorizontal
                                    ? {
                                          left: `${mark.pct}%`,
                                          top: '50%',
                                          transform: 'translate(-50%, -50%)',
                                      }
                                    : {
                                          bottom: `${mark.pct}%`,
                                          left: '50%',
                                          transform: 'translate(-50%, 50%)',
                                      }
                            }
                        >
                            <div
                                className={[
                                    'rounded-full',
                                    isMarkActive(mark.value)
                                        ? colors.markActive
                                        : colors.mark,
                                ].join(' ')}
                                style={{
                                    width: size === 'lg' ? 6 : 4,
                                    height: size === 'lg' ? 6 : 4,
                                }}
                            />
                            {mark.label && (
                                <div
                                    className={[
                                        'absolute text-xs text-muted-foreground whitespace-nowrap',
                                        isHorizontal
                                            ? 'top-full mt-1 left-1/2 -translate-x-1/2'
                                            : 'left-full ml-2 top-1/2 -translate-y-1/2',
                                    ].join(' ')}
                                >
                                    {mark.label}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Thumbs */}
                    {isRange ? (
                        <>
                            {renderThumb(0, (current as [number, number])[0])}
                            {renderThumb(1, (current as [number, number])[1])}
                        </>
                    ) : (
                        renderThumb(0, current as number)
                    )}
                </div>
            </div>
        </div>
    )
}
