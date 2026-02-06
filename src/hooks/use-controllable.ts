import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Unifies controlled and uncontrolled component patterns.
 *
 * - If `value` is provided → controlled mode (consumer owns the state).
 * - If only `defaultValue` is provided → uncontrolled mode (internal state).
 * - `onChange` is called in both modes when the value changes.
 */
export function useControllable<T>(
    value: T | undefined,
    defaultValue: T,
    onChange?: (next: T) => void
): [T, (next: T) => void] {
    const isControlled = value !== undefined
    const isControlledRef = useRef(isControlled)

    useEffect(() => {
        if (import.meta.env.DEV) {
            if (isControlledRef.current !== isControlled) {
                console.warn(
                    'useControllable: A component changed from %s to %s. ' +
                        'This is likely a bug. Decide between controlled and uncontrolled for the lifetime of the component.',
                    isControlledRef.current ? 'controlled' : 'uncontrolled',
                    isControlled ? 'controlled' : 'uncontrolled'
                )
            }
            isControlledRef.current = isControlled
        }
    })

    const [internal, setInternal] = useState(defaultValue)

    const currentValue = isControlled ? value : internal

    const setValue = useCallback(
        (next: T) => {
            if (!isControlled) {
                setInternal(next)
            }
            onChange?.(next)
        },
        [isControlled, onChange]
    )

    return [currentValue, setValue]
}
