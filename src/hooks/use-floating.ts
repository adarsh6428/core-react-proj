import { useCallback, useEffect, useRef, useState } from 'react'

export type Placement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
    | 'right'
    | 'right-start'
    | 'right-end'

export interface FloatingOptions {
    placement?: Placement
    /** Pixel offset from the trigger along the main axis */
    offset?: number
    /** Flip to opposite side when there isn't enough space */
    flip?: boolean
}

interface FloatingPosition {
    x: number
    y: number
    placement: Placement
}

const VIEWPORT_PADDING = 8

function getOpposite(placement: Placement): Placement {
    const map: Partial<Record<Placement, Placement>> = {
        top: 'bottom',
        'top-start': 'bottom-start',
        'top-end': 'bottom-end',
        bottom: 'top',
        'bottom-start': 'top-start',
        'bottom-end': 'top-end',
        left: 'right',
        'left-start': 'right-start',
        'left-end': 'right-end',
        right: 'left',
        'right-start': 'left-start',
        'right-end': 'left-end',
    }
    return map[placement] ?? placement
}

function compute(
    triggerRect: DOMRect,
    contentRect: DOMRect,
    placement: Placement,
    offset: number
): { x: number; y: number } {
    const [side, align] = placement.split('-') as [string, string | undefined]
    let x = 0
    let y = 0

    // Main axis position
    switch (side) {
        case 'top':
            y = triggerRect.top - contentRect.height - offset
            break
        case 'bottom':
            y = triggerRect.bottom + offset
            break
        case 'left':
            x = triggerRect.left - contentRect.width - offset
            break
        case 'right':
            x = triggerRect.right + offset
            break
    }

    // Cross-axis alignment
    if (side === 'top' || side === 'bottom') {
        switch (align) {
            case 'start':
                x = triggerRect.left
                break
            case 'end':
                x = triggerRect.right - contentRect.width
                break
            default:
                x =
                    triggerRect.left +
                    (triggerRect.width - contentRect.width) / 2
        }
    } else {
        switch (align) {
            case 'start':
                y = triggerRect.top
                break
            case 'end':
                y = triggerRect.bottom - contentRect.height
                break
            default:
                y =
                    triggerRect.top +
                    (triggerRect.height - contentRect.height) / 2
        }
    }

    return { x, y }
}

function fitsInViewport(
    pos: { x: number; y: number },
    contentRect: DOMRect
): boolean {
    return (
        pos.x >= VIEWPORT_PADDING &&
        pos.y >= VIEWPORT_PADDING &&
        pos.x + contentRect.width <= window.innerWidth - VIEWPORT_PADDING &&
        pos.y + contentRect.height <= window.innerHeight - VIEWPORT_PADDING
    )
}

/**
 * Lightweight floating positioning hook using `getBoundingClientRect`.
 *
 * Positions a floating content element relative to a trigger element.
 * Supports placement, offset, and automatic flipping when space is insufficient.
 */
export function useFloating(
    triggerRef: React.RefObject<HTMLElement | null>,
    contentRef: React.RefObject<HTMLElement | null>,
    options: FloatingOptions = {}
) {
    const { placement = 'bottom', offset = 4, flip = true } = options

    const [position, setPosition] = useState<FloatingPosition>({
        x: 0,
        y: 0,
        placement,
    })

    const update = useCallback(() => {
        const trigger = triggerRef.current
        const content = contentRef.current
        if (!trigger || !content) return

        const triggerRect = trigger.getBoundingClientRect()
        const contentRect = content.getBoundingClientRect()

        let pos = compute(triggerRect, contentRect, placement, offset)
        let finalPlacement = placement

        if (flip && !fitsInViewport(pos, contentRect)) {
            const flipped = getOpposite(placement)
            const flippedPos = compute(
                triggerRect,
                contentRect,
                flipped,
                offset
            )
            if (fitsInViewport(flippedPos, contentRect)) {
                pos = flippedPos
                finalPlacement = flipped
            }
        }

        // Clamp to viewport edges as a final fallback
        pos.x = Math.max(
            VIEWPORT_PADDING,
            Math.min(
                pos.x,
                window.innerWidth - contentRect.width - VIEWPORT_PADDING
            )
        )
        pos.y = Math.max(
            VIEWPORT_PADDING,
            Math.min(
                pos.y,
                window.innerHeight - contentRect.height - VIEWPORT_PADDING
            )
        )

        setPosition({ x: pos.x, y: pos.y, placement: finalPlacement })
    }, [triggerRef, contentRef, placement, offset, flip])

    const updateRef = useRef(update)
    useEffect(() => {
        updateRef.current = update
    })

    // Track content element existence to trigger updates when it mounts
    const [contentMounted, setContentMounted] = useState(false)

    useEffect(() => {
        // Check if content element exists and update tracking state
        const hasContent = contentRef.current !== null
        if (hasContent !== contentMounted) {
            setContentMounted(hasContent)
        }
    }, [contentRef, contentMounted])

    useEffect(() => {
        function handleUpdate() {
            updateRef.current()
        }

        // Run initial positioning
        handleUpdate()

        window.addEventListener('scroll', handleUpdate, true)
        window.addEventListener('resize', handleUpdate)
        return () => {
            window.removeEventListener('scroll', handleUpdate, true)
            window.removeEventListener('resize', handleUpdate)
        }
    }, [contentMounted]) // Re-run when content element mounts/unmounts

    return {
        x: position.x,
        y: position.y,
        placement: position.placement,
        update,
    }
}
