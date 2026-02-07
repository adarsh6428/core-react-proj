import { useMemo } from 'react'

import { useId } from '@/hooks/use-id'

export interface ProgressProps {
    /** Ref to the root element */
    ref?: React.Ref<HTMLDivElement>
    /** Visual shape */
    variant?: 'linear' | 'circular'
    /** Behavior mode */
    mode?: 'determinate' | 'indeterminate' | 'buffer'
    /** Completion value (0–100), used in determinate/buffer modes */
    value?: number
    /** Buffer value (0–100), linear buffer mode only */
    bufferValue?: number
    /** Color variant */
    color?: 'primary' | 'secondary' | 'error' | 'success'
    /** Size */
    size?: 'sm' | 'md' | 'lg'
    /** Show percentage label inside circular progress */
    showLabel?: boolean
    /** Custom label formatter */
    formatLabel?: (value: number) => string
    /** Accessible label for screen readers */
    'aria-label'?: string
    className?: string
}

// --- Size configs ---

const linearHeight = { sm: 2, md: 4, lg: 6 } as const

const circularConfig = {
    sm: { size: 24, thickness: 3 },
    md: { size: 40, thickness: 3.6 },
    lg: { size: 56, thickness: 4 },
} as const

// --- Color maps (full Tailwind class names for static analysis) ---

const colorClasses = {
    primary: {
        track: 'bg-primary/20',
        fill: 'bg-primary',
        svgTrack: 'stroke-primary/20',
        svgFill: 'stroke-primary',
        label: 'text-primary',
    },
    secondary: {
        track: 'bg-muted-foreground/20',
        fill: 'bg-muted-foreground',
        svgTrack: 'stroke-muted-foreground/20',
        svgFill: 'stroke-muted-foreground',
        label: 'text-muted-foreground',
    },
    error: {
        track: 'bg-error/20',
        fill: 'bg-error',
        svgTrack: 'stroke-error/20',
        svgFill: 'stroke-error',
        label: 'text-error',
    },
    success: {
        track: 'bg-success/20',
        fill: 'bg-success',
        svgTrack: 'stroke-success/20',
        svgFill: 'stroke-success',
        label: 'text-success',
    },
}

const labelSizes = { sm: 'text-[8px]', md: 'text-xs', lg: 'text-sm' } as const

// --- Keyframe styles (injected once via <style>) ---

const KEYFRAMES_ID = 'progress-keyframes'

function ensureKeyframes() {
    if (typeof document === 'undefined') return
    if (document.getElementById(KEYFRAMES_ID)) return

    const style = document.createElement('style')
    style.id = KEYFRAMES_ID
    style.textContent = `
        @media (prefers-reduced-motion: no-preference) {
            @keyframes progress-linear-1 {
                0%   { left: -35%; width: 35% }
                60%  { left: 100%; width: 35% }
                100% { left: 100%; width: 35% }
            }
            @keyframes progress-linear-2 {
                0%   { left: -200%; width: 100% }
                60%  { left: 107%; width: 100% }
                100% { left: 107%; width: 100% }
            }
            @keyframes progress-circular-rotate {
                100% { transform: rotate(360deg) }
            }
            @keyframes progress-circular-dash {
                0%   { stroke-dasharray: 1, 200; stroke-dashoffset: 0 }
                50%  { stroke-dasharray: 89, 200; stroke-dashoffset: -35 }
                100% { stroke-dasharray: 89, 200; stroke-dashoffset: -124 }
            }
        }
    `
    document.head.appendChild(style)
}

// --- Component ---

export function Progress({
    ref,
    variant = 'linear',
    mode = 'indeterminate',
    value = 0,
    bufferValue = 0,
    color = 'primary',
    size = 'md',
    showLabel = false,
    formatLabel = (v) => `${Math.round(v)}%`,
    'aria-label': ariaLabel,
    className = '',
}: ProgressProps) {
    ensureKeyframes()

    const labelId = useId(undefined, 'progress-label')
    const colors = colorClasses[color]
    const clampedValue = Math.max(0, Math.min(100, value))
    const clampedBuffer = Math.max(0, Math.min(100, bufferValue))
    const isDeterminate = mode === 'determinate' || mode === 'buffer'

    // Shared ARIA props
    const ariaProps = useMemo(
        () => ({
            role: 'progressbar' as const,
            'aria-label': ariaLabel,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            ...(isDeterminate ? { 'aria-valuenow': clampedValue } : {}),
        }),
        [ariaLabel, isDeterminate, clampedValue]
    )

    if (variant === 'circular') {
        return (
            <CircularProgress
                ref={ref}
                mode={mode}
                value={clampedValue}
                color={color}
                size={size}
                showLabel={showLabel}
                formatLabel={formatLabel}
                labelId={labelId}
                colors={colors}
                ariaProps={ariaProps}
                className={className}
            />
        )
    }

    return (
        <LinearProgress
            ref={ref}
            mode={mode}
            value={clampedValue}
            bufferValue={clampedBuffer}
            size={size}
            colors={colors}
            ariaProps={ariaProps}
            className={className}
        />
    )
}

// --- Linear sub-component ---

interface LinearInternalProps {
    ref?: React.Ref<HTMLDivElement>
    mode: 'determinate' | 'indeterminate' | 'buffer'
    value: number
    bufferValue: number
    size: 'sm' | 'md' | 'lg'
    colors: (typeof colorClasses)[keyof typeof colorClasses]
    ariaProps: Record<string, unknown>
    className: string
}

function LinearProgress({
    ref,
    mode,
    value,
    bufferValue,
    size,
    colors,
    ariaProps,
    className,
}: LinearInternalProps) {
    const height = linearHeight[size]

    return (
        <div
            ref={ref}
            {...ariaProps}
            className={[
                'relative w-full overflow-hidden rounded-full',
                colors.track,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            style={{ height }}
        >
            {/* Buffer bar (buffer mode only) */}
            {mode === 'buffer' && (
                <div
                    className={[
                        'absolute inset-y-0 left-0 rounded-full',
                        colors.fill,
                        'opacity-30',
                        'motion-safe:transition-[width] motion-safe:duration-300',
                    ].join(' ')}
                    style={{ width: `${bufferValue}%` }}
                />
            )}

            {/* Determinate / buffer fill */}
            {(mode === 'determinate' || mode === 'buffer') && (
                <div
                    className={[
                        'absolute inset-y-0 left-0 rounded-full',
                        colors.fill,
                        'motion-safe:transition-[width] motion-safe:duration-300',
                    ].join(' ')}
                    style={{ width: `${value}%` }}
                />
            )}

            {/* Indeterminate animated bars */}
            {mode === 'indeterminate' && (
                <>
                    <div
                        className={[
                            'absolute inset-y-0 rounded-full',
                            colors.fill,
                        ].join(' ')}
                        style={{
                            animation:
                                'progress-linear-1 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite',
                        }}
                    />
                    <div
                        className={[
                            'absolute inset-y-0 rounded-full',
                            colors.fill,
                        ].join(' ')}
                        style={{
                            animation:
                                'progress-linear-2 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite',
                        }}
                    />
                </>
            )}
        </div>
    )
}

// --- Circular sub-component ---

interface CircularInternalProps {
    ref?: React.Ref<HTMLDivElement>
    mode: 'determinate' | 'indeterminate' | 'buffer'
    value: number
    color: 'primary' | 'secondary' | 'error' | 'success'
    size: 'sm' | 'md' | 'lg'
    showLabel: boolean
    formatLabel: (value: number) => string
    labelId: string
    colors: (typeof colorClasses)[keyof typeof colorClasses]
    ariaProps: Record<string, unknown>
    className: string
}

function CircularProgress({
    ref,
    mode,
    value,
    size,
    showLabel,
    formatLabel,
    labelId,
    colors,
    ariaProps,
    className,
}: CircularInternalProps) {
    const cfg = circularConfig[size]
    const radius = (cfg.size - cfg.thickness) / 2
    const circumference = 2 * Math.PI * radius
    const isDeterminate = mode === 'determinate' || mode === 'buffer'

    const dashOffset = isDeterminate
        ? circumference - (value / 100) * circumference
        : 0

    const center = cfg.size / 2

    return (
        <div
            ref={ref}
            {...ariaProps}
            className={[
                'relative inline-flex items-center justify-center',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            style={{ width: cfg.size, height: cfg.size }}
        >
            <svg
                viewBox={`0 0 ${cfg.size} ${cfg.size}`}
                width={cfg.size}
                height={cfg.size}
                className={[!isDeterminate ? '' : ''].join(' ')}
                style={
                    !isDeterminate
                        ? {
                              animation:
                                  'progress-circular-rotate 1.4s linear infinite',
                          }
                        : undefined
                }
            >
                {/* Background track circle */}
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    strokeWidth={cfg.thickness}
                    className={colors.svgTrack}
                />

                {/* Progress arc */}
                <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    strokeWidth={cfg.thickness}
                    strokeLinecap="round"
                    className={colors.svgFill}
                    style={
                        isDeterminate
                            ? {
                                  strokeDasharray: circumference,
                                  strokeDashoffset: dashOffset,
                                  transform: 'rotate(-90deg)',
                                  transformOrigin: 'center',
                                  transition: 'stroke-dashoffset 0.3s ease',
                              }
                            : {
                                  strokeDasharray: '89, 200',
                                  strokeDashoffset: 0,
                                  animation:
                                      'progress-circular-dash 1.4s ease-in-out infinite',
                              }
                    }
                />
            </svg>

            {/* Label */}
            {showLabel && isDeterminate && (
                <span
                    id={labelId}
                    className={[
                        'absolute font-medium leading-none',
                        labelSizes[size],
                        colors.label,
                    ].join(' ')}
                >
                    {formatLabel(value)}
                </span>
            )}
        </div>
    )
}
