import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

import { useMediaQuery } from '@/hooks/use-media-query'

import type { ToastData, ToastVariant } from './toast-store'
import { getSnapshot, subscribe, toast } from './toast-store'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ToastPosition =
    | 'top-right'
    | 'top-center'
    | 'top-left'
    | 'bottom-right'
    | 'bottom-center'
    | 'bottom-left'

export interface ToasterProps {
    /** Position on screen (default: 'top-right') */
    position?: ToastPosition
}

// ---------------------------------------------------------------------------
// Keyframes (injected once via <style>)
// ---------------------------------------------------------------------------

const TOAST_KEYFRAMES = `
/* Bounce In — Right */
@keyframes toast-bounce-in-right {
    from, 60%, 75%, 90%, to {
        animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
    }
    from {
        opacity: 0;
        transform: translate3d(calc(100% + 1rem), 0, 0);
    }
    60% {
        opacity: 1;
        transform: translate3d(-25px, 0, 0);
    }
    75% { transform: translate3d(10px, 0, 0); }
    90% { transform: translate3d(-5px, 0, 0); }
    to   { transform: none; }
}
/* Bounce Out — Right */
@keyframes toast-bounce-out-right {
    20% {
        opacity: 1;
        transform: translate3d(-20px, 0, 0);
    }
    to {
        opacity: 0;
        transform: translate3d(calc(100% + 1rem), 0, 0);
    }
}

/* Bounce In — Left */
@keyframes toast-bounce-in-left {
    from, 60%, 75%, 90%, to {
        animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
    }
    from {
        opacity: 0;
        transform: translate3d(calc(-100% - 1rem), 0, 0);
    }
    60% {
        opacity: 1;
        transform: translate3d(25px, 0, 0);
    }
    75% { transform: translate3d(-10px, 0, 0); }
    90% { transform: translate3d(5px, 0, 0); }
    to   { transform: none; }
}
/* Bounce Out — Left */
@keyframes toast-bounce-out-left {
    20% {
        opacity: 1;
        transform: translate3d(20px, 0, 0);
    }
    to {
        opacity: 0;
        transform: translate3d(calc(-100% - 1rem), 0, 0);
    }
}

/* Bounce In — Down (enters from top) */
@keyframes toast-bounce-in-down {
    from, 60%, 75%, 90%, to {
        animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
    }
    from {
        opacity: 0;
        transform: translate3d(0, calc(-100% - 1rem), 0);
    }
    60% {
        opacity: 1;
        transform: translate3d(0, 25px, 0);
    }
    75% { transform: translate3d(0, -10px, 0); }
    90% { transform: translate3d(0, 5px, 0); }
    to   { transform: none; }
}
/* Bounce Out — Up (exits toward top) */
@keyframes toast-bounce-out-up {
    20% {
        transform: translate3d(0, 10px, 0);
    }
    40%, 45% {
        opacity: 1;
        transform: translate3d(0, 20px, 0);
    }
    to {
        opacity: 0;
        transform: translate3d(0, calc(-100% - 1rem), 0);
    }
}

/* Bounce In — Up (enters from bottom) */
@keyframes toast-bounce-in-up {
    from, 60%, 75%, 90%, to {
        animation-timing-function: cubic-bezier(0.215, 0.61, 0.355, 1);
    }
    from {
        opacity: 0;
        transform: translate3d(0, calc(100% + 1rem), 0);
    }
    60% {
        opacity: 1;
        transform: translate3d(0, -20px, 0);
    }
    75% { transform: translate3d(0, 10px, 0); }
    90% { transform: translate3d(0, -5px, 0); }
    to   { transform: none; }
}
/* Bounce Out — Down (exits toward bottom) */
@keyframes toast-bounce-out-down {
    20% {
        transform: translate3d(0, -10px, 0);
    }
    40%, 45% {
        opacity: 1;
        transform: translate3d(0, -20px, 0);
    }
    to {
        opacity: 0;
        transform: translate3d(0, calc(100% + 1rem), 0);
    }
}

/* Reduced-motion fallbacks */
@keyframes toast-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
}
@keyframes toast-fade-out {
    from { opacity: 1; }
    to   { opacity: 0; }
}
/* Progress bar — uses scaleX (GPU-composited) instead of width */
@keyframes toast-progress {
    from { transform: scaleX(1); }
    to   { transform: scaleX(0); }
}
`

// ---------------------------------------------------------------------------
// One-time style injection
// ---------------------------------------------------------------------------

let stylesInjected = false
function ensureStyles() {
    if (stylesInjected) return
    stylesInjected = true
    const style = document.createElement('style')
    style.textContent = TOAST_KEYFRAMES
    document.head.appendChild(style)
}

// ---------------------------------------------------------------------------
// Variant config
// ---------------------------------------------------------------------------

const variantStyles: Record<
    ToastVariant,
    { iconBg: string; icon: string; progress: string }
> = {
    success: {
        iconBg: 'bg-emerald-50 dark:bg-emerald-500/15',
        icon: 'text-emerald-600 dark:text-emerald-400',
        progress: 'bg-emerald-500 dark:bg-emerald-400',
    },
    error: {
        iconBg: 'bg-red-50 dark:bg-red-500/15',
        icon: 'text-red-600 dark:text-red-400',
        progress: 'bg-red-500 dark:bg-red-400',
    },
    warning: {
        iconBg: 'bg-amber-50 dark:bg-amber-500/15',
        icon: 'text-amber-600 dark:text-amber-400',
        progress: 'bg-amber-500 dark:bg-amber-400',
    },
    info: {
        iconBg: 'bg-blue-50 dark:bg-blue-500/15',
        icon: 'text-blue-600 dark:text-blue-400',
        progress: 'bg-blue-500 dark:bg-blue-400',
    },
}

// ---------------------------------------------------------------------------
// Icons (inline SVGs)
// ---------------------------------------------------------------------------

function SuccessIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

function ErrorIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    )
}

function WarningIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    )
}

function InfoIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
        >
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    )
}

function CloseIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
        >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    )
}

const variantIcons: Record<ToastVariant, () => React.JSX.Element> = {
    success: SuccessIcon,
    error: ErrorIcon,
    warning: WarningIcon,
    info: InfoIcon,
}

// ---------------------------------------------------------------------------
// Position classes
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Position → animation direction mapping
// ---------------------------------------------------------------------------

type AnimDirection = 'right' | 'left' | 'down' | 'up'

function getAnimDirection(position: ToastPosition): AnimDirection {
    if (position.endsWith('right')) return 'right'
    if (position.endsWith('left')) return 'left'
    if (position === 'top-center') return 'down'
    return 'up' // bottom-center
}

const bounceAnimations: Record<AnimDirection, { enter: string; exit: string }> =
    {
        right: {
            enter: 'toast-bounce-in-right',
            exit: 'toast-bounce-out-right',
        },
        left: { enter: 'toast-bounce-in-left', exit: 'toast-bounce-out-left' },
        down: { enter: 'toast-bounce-in-down', exit: 'toast-bounce-out-up' },
        up: { enter: 'toast-bounce-in-up', exit: 'toast-bounce-out-down' },
    }

const positionClasses: Record<ToastPosition, string> = {
    'top-right': 'top-4 right-4 items-end',
    'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
    'top-left': 'top-4 left-4 items-start',
    'bottom-right': 'bottom-4 right-4 items-end',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center',
    'bottom-left': 'bottom-4 left-4 items-start',
}

// ---------------------------------------------------------------------------
// ToastCard
// ---------------------------------------------------------------------------

interface ToastCardProps {
    data: ToastData
    position: ToastPosition
    paused: boolean
    prefersReducedMotion: boolean
}

function ToastCard({
    data,
    position,
    paused,
    prefersReducedMotion,
}: ToastCardProps) {
    const styles = variantStyles[data.variant]
    const Icon = variantIcons[data.variant]

    const handleDismiss = useCallback(() => {
        toast.dismiss(data.id)
    }, [data.id])

    // Auto-dismiss timer
    useEffect(() => {
        if (data.duration === 0 || paused || data.exiting) return

        const remaining = Math.max(
            0,
            data.duration - (Date.now() - data.createdAt)
        )
        if (remaining <= 0) {
            handleDismiss()
            return
        }

        const timeout = setTimeout(handleDismiss, remaining)
        return () => clearTimeout(timeout)
    }, [data.duration, data.createdAt, data.exiting, paused, handleDismiss])

    const anim = bounceAnimations[getAnimDirection(position)]

    const animationStyle: React.CSSProperties = data.exiting
        ? {
              animation: prefersReducedMotion
                  ? 'toast-fade-out 250ms ease-in forwards'
                  : `${anim.exit} 500ms both`,
          }
        : {
              animation: prefersReducedMotion
                  ? 'toast-fade-in 200ms ease-out forwards'
                  : `${anim.enter} 500ms both`,
          }

    return (
        <div
            role={
                data.variant === 'error' || data.variant === 'warning'
                    ? 'alert'
                    : 'status'
            }
            style={animationStyle}
            className="pointer-events-auto relative w-95 overflow-hidden rounded-xl shadow-sm bg-white dark:bg-[oklch(0.18_0_0)]"
        >
            {/* Content */}
            <div className="flex gap-3 py-3.5 px-3.5">
                {/* Icon with tinted background */}
                <div
                    className={[
                        'shrink-0 mt-0.5 flex h-7 w-7 items-center justify-center rounded-full',
                        styles.iconBg,
                        styles.icon,
                    ].join(' ')}
                >
                    <Icon />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm font-medium text-foreground leading-snug">
                        {data.message}
                    </p>
                    {data.description && (
                        <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                            {data.description}
                        </p>
                    )}
                </div>

                {/* Close button */}
                {data.dismissible && (
                    <button
                        type="button"
                        onClick={handleDismiss}
                        className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:text-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        aria-label="Dismiss notification"
                    >
                        <CloseIcon />
                    </button>
                )}
            </div>

            {/* Progress bar */}
            {data.duration > 0 && (
                <div className="h-0.75 w-full bg-foreground/4">
                    <div
                        className={[
                            'h-full w-full origin-left',
                            styles.progress,
                        ].join(' ')}
                        style={{
                            animation: `toast-progress ${data.duration}ms linear forwards`,
                            animationPlayState: paused ? 'paused' : 'running',
                        }}
                    />
                </div>
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// ToastSlot — collapses height smoothly when a toast exits
// ---------------------------------------------------------------------------

interface ToastSlotProps {
    exiting: boolean
    children: React.ReactNode
}

function ToastSlot({ exiting, children }: ToastSlotProps) {
    return (
        <div
            className={[
                'grid transition-[grid-template-rows,margin] duration-300 ease-out',
                exiting ? 'grid-rows-[0fr] mb-0' : 'grid-rows-[1fr] mb-3',
            ].join(' ')}
        >
            {children}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Toaster (mount once near root)
// ---------------------------------------------------------------------------

export function Toaster({ position = 'top-right' }: ToasterProps) {
    const allToasts = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    const [paused, setPaused] = useState(false)

    // Inject keyframe styles once into <head>
    useEffect(ensureStyles, [])

    const prefersReducedMotion = useMediaQuery(
        '(prefers-reduced-motion: reduce)'
    )

    const visible = allToasts

    const handleMouseEnter = useCallback(() => setPaused(true), [])
    const handleMouseLeave = useCallback(() => setPaused(false), [])

    if (visible.length === 0) return null

    const isBottom = position.startsWith('bottom')

    return createPortal(
        <div
            aria-live="polite"
            role="region"
            aria-label="Notifications"
            className={[
                'fixed z-9999 flex flex-col pointer-events-none',
                positionClasses[position],
            ].join(' ')}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {(isBottom ? [...visible].reverse() : visible).map((t) => (
                <ToastSlot key={t.id} exiting={!!t.exiting}>
                    <ToastCard
                        data={t}
                        position={position}
                        paused={paused}
                        prefersReducedMotion={prefersReducedMotion}
                    />
                </ToastSlot>
            ))}
        </div>,
        document.body
    )
}
