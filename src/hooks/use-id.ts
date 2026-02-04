import { useId as useReactId } from 'react'

/**
 * Generates a stable, unique ID for ARIA attribute pairing.
 *
 * Wraps React 19's built-in `useId` with an optional prefix for readability.
 * If the consumer provides an explicit `id`, that takes priority.
 */
export function useId(explicitId?: string, prefix?: string): string {
    const reactId = useReactId()

    if (explicitId) return explicitId

    return prefix ? `${prefix}-${reactId}` : reactId
}
