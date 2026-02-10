import { createContext, useCallback, useEffect, useRef, useState } from 'react'

import type { Theme, ThemeContextValue } from './types'
import { THEMES } from './types'

const STORAGE_KEY = 'theme'
const TRANSITION_DURATION = 300

function applyTheme(theme: Theme) {
    if (typeof document !== 'undefined') {
        document.documentElement.className = theme
    }
}

function getSavedTheme(): Theme {
    if (typeof window === 'undefined') return 'light'

    try {
        const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
        return saved && THEMES.includes(saved) ? saved : 'light'
    } catch {
        return 'light'
    }
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(getSavedTheme)
    const [isTransitioning, setIsTransitioning] = useState(false)
    const timeoutRef = useRef<number | null>(null)

    const setTheme = useCallback((newTheme: Theme) => {
        // Clear any pending transition timeout
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current)
        }

        setIsTransitioning(true)
        setThemeState(newTheme)

        try {
            if (typeof window !== 'undefined') {
                localStorage.setItem(STORAGE_KEY, newTheme)
            }
        } catch {
            // Silently fail if localStorage is blocked
        }

        applyTheme(newTheme)

        timeoutRef.current = window.setTimeout(() => {
            setIsTransitioning(false)
            timeoutRef.current = null
        }, TRANSITION_DURATION)
    }, [])

    // Apply theme on mount
    useEffect(() => {
        applyTheme(theme)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [])

    return (
        <ThemeContext.Provider value={{ theme, setTheme, isTransitioning }}>
            {children}
        </ThemeContext.Provider>
    )
}
