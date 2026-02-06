import { useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container: HTMLElement): HTMLElement[] {
    return Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
    )
}

/**
 * Traps keyboard focus within a container element while `active` is true.
 *
 * - Moves focus to the first focusable element on activation.
 * - Wraps Tab / Shift+Tab at the container boundaries.
 * - Restores focus to the previously focused element on deactivation.
 */
export function useFocusTrap(
    ref: React.RefObject<HTMLElement | null>,
    active: boolean
) {
    const previousFocusRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        if (!active) return

        const container = ref.current
        if (!container) return

        // Save the element that had focus before trapping
        previousFocusRef.current = document.activeElement as HTMLElement | null

        // Move focus into the trap
        const focusable = getFocusableElements(container)
        if (focusable.length > 0) {
            focusable[0].focus()
        } else {
            // If no focusable children, make the container itself focusable
            container.setAttribute('tabindex', '-1')
            container.focus()
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Tab' || !container) return

            const elements = getFocusableElements(container)
            if (elements.length === 0) {
                event.preventDefault()
                return
            }

            const first = elements[0]
            const last = elements[elements.length - 1]

            if (event.shiftKey) {
                if (document.activeElement === first) {
                    event.preventDefault()
                    last.focus()
                }
            } else {
                if (document.activeElement === last) {
                    event.preventDefault()
                    first.focus()
                }
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)

            // Restore focus to the element that had focus before trapping
            previousFocusRef.current?.focus()
        }
    }, [ref, active])
}
