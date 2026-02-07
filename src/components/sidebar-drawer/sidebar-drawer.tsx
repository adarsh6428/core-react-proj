import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/button'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import { useId } from '@/hooks/use-id'
import { useMediaQuery } from '@/hooks/use-media-query'

export interface SidebarDrawerProps {
    open: boolean
    onClose: () => void
    /** 'flexible' = custom width via width prop. 'fullscreen' = 100vw. */
    mode?: 'flexible' | 'fullscreen'
    /** CSS width value when mode='flexible'. e.g. '480px', '50%', '30rem'. Ignored in fullscreen. */
    width?: string
    /** Drawer title — rendered in the header bar */
    title?: string
    /** Which side to slide in from */
    side?: 'left' | 'right'
    /** Close on backdrop click (default: true) */
    closeOnBackdropClick?: boolean
    /** Close on Escape key (default: true) */
    closeOnEscape?: boolean
    className?: string
    children: ReactNode
}

const TRANSITION_DURATION = 250

export function SidebarDrawer({
    open,
    onClose,
    mode = 'flexible',
    width = '480px',
    title,
    side = 'right',
    closeOnBackdropClick = true,
    closeOnEscape = true,
    className = '',
    children,
}: SidebarDrawerProps) {
    const panelRef = useRef<HTMLDivElement>(null)
    const titleId = useId(undefined, 'drawer-title')
    const prefersReducedMotion = useMediaQuery(
        '(prefers-reduced-motion: reduce)'
    )

    // `visible` drives the CSS transition target state.
    // shouldRender = open || visible — keeps DOM alive during exit animation.
    // isActive = open && visible — panel is in its visible position.
    const [visible, setVisible] = useState(false)
    const shouldRender = open || visible
    const isActive = open && visible

    useFocusTrap(panelRef, open)

    // Enter: after mount + paint, set visible to trigger slide-in transition.
    // All setState calls are inside async callbacks (rAF), not synchronous in the effect body.
    useEffect(() => {
        if (!open) return

        const frame = prefersReducedMotion
            ? requestAnimationFrame(() => setVisible(true))
            : requestAnimationFrame(() => {
                  requestAnimationFrame(() => setVisible(true))
              })

        return () => cancelAnimationFrame(frame)
    }, [open, prefersReducedMotion])

    // Exit cleanup: unmount after transition ends, with a safety timeout fallback.
    useEffect(() => {
        if (!open && visible) {
            const delay = prefersReducedMotion ? 0 : TRANSITION_DURATION + 50
            const timer = setTimeout(() => setVisible(false), delay)
            return () => clearTimeout(timer)
        }
    }, [open, visible, prefersReducedMotion])

    // Unmount eagerly when panel's own slide transition finishes
    const handleTransitionEnd = useCallback(
        (event: React.TransitionEvent) => {
            if (event.target === event.currentTarget && !open) {
                setVisible(false)
            }
        },
        [open]
    )

    // Escape key
    useEffect(() => {
        if (!open || !closeOnEscape) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.stopPropagation()
                onClose()
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [open, closeOnEscape, onClose])

    // Body scroll lock
    useEffect(() => {
        if (!open) return

        const original = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = original
        }
    }, [open])

    const handleBackdropClick = useCallback(
        (event: React.MouseEvent) => {
            if (closeOnBackdropClick && event.target === event.currentTarget) {
                onClose()
            }
        },
        [closeOnBackdropClick, onClose]
    )

    if (!shouldRender) return null

    const isRight = side === 'right'
    const isFullscreen = mode === 'fullscreen'

    const panelStyle: React.CSSProperties = {
        width: isFullscreen ? '100vw' : width,
        maxWidth: '100vw',
        ...(prefersReducedMotion
            ? {}
            : {
                  transition: `transform ${TRANSITION_DURATION}ms cubic-bezier(0.32, 0.72, 0, 1)`,
                  transform: isActive
                      ? 'translateX(0)'
                      : `translateX(${isRight ? '100%' : '-100%'})`,
              }),
    }

    const backdropStyle: React.CSSProperties = prefersReducedMotion
        ? {}
        : {
              transition: `opacity ${TRANSITION_DURATION}ms ease`,
              opacity: isActive ? 1 : 0,
          }

    return createPortal(
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close; Escape key handled globally
        <div
            className={[
                'fixed inset-0 z-50 flex',
                isRight ? 'justify-end' : 'justify-start',
                'bg-overlay',
            ].join(' ')}
            style={backdropStyle}
            onClick={handleBackdropClick}
        >
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                className={[
                    'flex h-full flex-col bg-surface shadow-xl',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                style={panelStyle}
                onTransitionEnd={handleTransitionEnd}
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
                    {title ? (
                        <h2
                            id={titleId}
                            className="text-lg font-semibold text-foreground"
                        >
                            {title}
                        </h2>
                    ) : (
                        <div />
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </Button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    )
}
