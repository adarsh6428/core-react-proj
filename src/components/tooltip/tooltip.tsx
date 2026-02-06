import {
    cloneElement,
    isValidElement,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'
import type { ReactElement, ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { useFloating } from '@/hooks/use-floating'
import type { Placement } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'
import { useMediaQuery } from '@/hooks/use-media-query'

export interface TooltipProps {
    content: ReactNode
    /** Preferred placement */
    placement?: 'top' | 'bottom' | 'left' | 'right'
    /** Delay before showing (ms) */
    delayShow?: number
    /** Delay before hiding (ms) */
    delayHide?: number
    children: ReactElement
}

export function Tooltip({
    content,
    placement = 'top',
    delayShow = 200,
    delayHide = 100,
    children,
}: TooltipProps) {
    const [open, setOpen] = useState(false)
    const triggerRef = useRef<HTMLElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const showTimeout = useRef<ReturnType<typeof setTimeout>>(null)
    const hideTimeout = useRef<ReturnType<typeof setTimeout>>(null)
    const tooltipId = useId(undefined, 'tooltip')
    const prefersReducedMotion = useMediaQuery(
        '(prefers-reduced-motion: reduce)'
    )

    const {
        x,
        y,
        placement: resolvedPlacement,
    } = useFloating(triggerRef, contentRef, {
        placement: placement as Placement,
        offset: 8,
        flip: true,
    })

    const clearTimers = useCallback(() => {
        if (showTimeout.current) clearTimeout(showTimeout.current)
        if (hideTimeout.current) clearTimeout(hideTimeout.current)
    }, [])

    const show = useCallback(() => {
        clearTimers()
        showTimeout.current = setTimeout(() => setOpen(true), delayShow)
    }, [clearTimers, delayShow])

    const hide = useCallback(() => {
        clearTimers()
        hideTimeout.current = setTimeout(() => setOpen(false), delayHide)
    }, [clearTimers, delayHide])

    const showImmediate = useCallback(() => {
        clearTimers()
        setOpen(true)
    }, [clearTimers])

    useEffect(() => {
        if (!open) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false)
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [open])

    useEffect(() => {
        return () => clearTimers()
    }, [clearTimers])

    if (!isValidElement(children)) return children

    /* eslint-disable react-hooks/refs -- cloneElement attaches ref, doesn't read .current during render */
    const trigger = cloneElement(
        children as ReactElement<Record<string, unknown>>,
        {
            ref: triggerRef,
            onMouseEnter: show,
            onMouseLeave: hide,
            onFocus: showImmediate,
            onBlur: hide,
            'aria-describedby': open ? tooltipId : undefined,
        }
    )
    /* eslint-enable react-hooks/refs */

    // Arrow direction is opposite to resolved placement
    const arrowMap: Record<string, string> = {
        top: 'top-full left-1/2 -translate-x-1/2 border-t-foreground border-x-transparent border-b-transparent border-4',
        bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-foreground border-x-transparent border-t-transparent border-4',
        left: 'left-full top-1/2 -translate-y-1/2 border-l-foreground border-y-transparent border-r-transparent border-4',
        right: 'right-full top-1/2 -translate-y-1/2 border-r-foreground border-y-transparent border-l-transparent border-4',
    }

    const side = resolvedPlacement.split('-')[0]

    return (
        <>
            {trigger}
            {open &&
                createPortal(
                    <div
                        ref={contentRef}
                        id={tooltipId}
                        role="tooltip"
                        className={[
                            'fixed z-50 max-w-xs rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-md',
                            prefersReducedMotion
                                ? ''
                                : 'animate-in fade-in duration-fast',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                        style={{ left: x, top: y }}
                    >
                        {content}
                        <span
                            className={`absolute ${arrowMap[side] ?? arrowMap.top}`}
                            aria-hidden="true"
                        />
                    </div>,
                    document.body
                )}
        </>
    )
}
