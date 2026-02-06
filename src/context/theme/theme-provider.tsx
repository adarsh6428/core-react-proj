import { createContext, useCallback, useEffect, useState } from 'react'

import type { Theme, ThemeContextValue } from './types'
import { THEMES } from './types'

const STORAGE_KEY = 'theme'
const TRANSITION_DURATION = 300

function applyTheme(theme: Theme) {
    document.documentElement.className = theme
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => {
        const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
        return saved && THEMES.includes(saved) ? saved : 'light'
    })

    const [isTransitioning, setIsTransitioning] = useState(false)

    const setTheme = useCallback((newTheme: Theme) => {
        setIsTransitioning(true)
        setThemeState(newTheme)
        localStorage.setItem(STORAGE_KEY, newTheme)
        applyTheme(newTheme)

        setTimeout(() => {
            setIsTransitioning(false)
        }, TRANSITION_DURATION)
    }, [])

    useEffect(() => {
        applyTheme(theme)
    }, [theme])

    return (
        <ThemeContext value={{ theme, setTheme, isTransitioning }}>
            {children}
        </ThemeContext>
    )
}
