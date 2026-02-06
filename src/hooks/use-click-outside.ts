import { useEffect, useRef } from 'react'

/**
 * Calls `handler` when a pointer event occurs outside the referenced element.
 *
 * Uses `pointerdown` for better cross-device support (mouse + touch + pen).
 * The handler ref is kept stable so consumers don't need to memoize it.
 */
export function useClickOutside<T extends HTMLElement>(
    ref: React.RefObject<T | null>,
    handler: (event: PointerEvent) => void,
    active = true
) {
    const handlerRef = useRef(handler)
    useEffect(() => {
        handlerRef.current = handler
    })

    useEffect(() => {
        if (!active) return

        function listener(event: PointerEvent) {
            const el = ref.current
            if (!el || el.contains(event.target as Node)) return
            handlerRef.current(event)
        }

        document.addEventListener('pointerdown', listener)
        return () => document.removeEventListener('pointerdown', listener)
    }, [ref, active])
}
