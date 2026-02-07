import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useFocusTrap } from '@/hooks/use-focus-trap'
import { useId } from '@/hooks/use-id'
import { useMediaQuery } from '@/hooks/use-media-query'

export interface ModalProps {
    open: boolean
    onClose: () => void
    /** Title displayed in header */
    title?: string
    /** Description for screen readers */
    description?: string
    /** Size of the modal */
    size?: 'sm' | 'md' | 'lg' | 'fullscreen'
    /** Whether clicking backdrop closes the modal */
    closeOnBackdropClick?: boolean
    /** Whether Escape key closes the modal */
    closeOnEscape?: boolean
    children: ReactNode
}

const sizeClasses: Record<string, string> = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-3xl',
    fullscreen: '', // Handled separately in conditional logic
}

export function Modal({
    open,
    onClose,
    title,
    description,
    size = 'md',
    closeOnBackdropClick = true,
    closeOnEscape = true,
    children,
}: ModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null)
    const titleId = useId(undefined, 'modal-title')
    const descId = useId(undefined, 'modal-desc')
    const prefersReducedMotion = useMediaQuery(
        '(prefers-reduced-motion: reduce)'
    )

    useFocusTrap(dialogRef, open)

    // Escape key handling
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

    if (!open) return null

    function handleBackdropClick(event: React.MouseEvent) {
        if (closeOnBackdropClick && event.target === event.currentTarget) {
            onClose()
        }
    }

    const animationClasses = prefersReducedMotion
        ? ''
        : 'animate-in fade-in duration-normal'

    return createPortal(
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close; Escape key handled globally
        <div
            className={[
                'fixed inset-0 z-50 flex items-center justify-center bg-overlay',
                animationClasses,
            ]
                .filter(Boolean)
                .join(' ')}
            onClick={handleBackdropClick}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                aria-describedby={description ? descId : undefined}
                className={[
                    'relative w-full bg-surface shadow-xl',
                    'flex flex-col',
                    size === 'fullscreen'
                        ? 'm-0 h-screen w-screen rounded-none'
                        : 'mx-4 max-h-[85vh] rounded-lg',
                    sizeClasses[size],
                ]
                    .filter(Boolean)
                    .join(' ')}
            >
                {/* Header */}
                {title && (
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                        <h2
                            id={titleId}
                            className="text-lg font-semibold text-foreground"
                        >
                            {title}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            aria-label="Close"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                aria-hidden="true"
                            >
                                <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Description (visually hidden if no title, but still announced) */}
                {description && (
                    <p
                        id={descId}
                        className={
                            title
                                ? 'sr-only'
                                : 'px-6 pt-4 text-sm text-muted-foreground'
                        }
                    >
                        {description}
                    </p>
                )}

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                    {children}
                </div>

                {/* Close button if no title header */}
                {!title && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        aria-label="Close"
                    >
                        <svg
                            className="h-4 w-4"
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
        </div>,
        document.body
    )
}
