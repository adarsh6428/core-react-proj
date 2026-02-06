import { useEffect, useState } from 'react'

/**
 * Subscribes to a CSS media query and returns whether it currently matches.
 *
 * Common usage:
 * - `useMediaQuery('(prefers-reduced-motion: reduce)')` → motion preferences
 * - `useMediaQuery('(prefers-color-scheme: dark)')` → color scheme
 * - `useMediaQuery('(min-width: 768px)')` → responsive breakpoints
 */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(() => {
        if (typeof window === 'undefined') return false
        return window.matchMedia(query).matches
    })

    useEffect(() => {
        const mql = window.matchMedia(query)

        function handler(event: MediaQueryListEvent) {
            setMatches(event.matches)
        }

        // Sync initial value and subscribe to changes
        handler({ matches: mql.matches } as MediaQueryListEvent)

        mql.addEventListener('change', handler)
        return () => mql.removeEventListener('change', handler)
    }, [query])

    return matches
}
