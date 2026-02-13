import { createContext, useCallback, useEffect, useRef, useState } from 'react'

import type {
    ColorTheme,
    CustomThemeColors,
    Mode,
    ThemeContextValue,
} from './types'
import { COLOR_THEMES } from './types'

const STORAGE_KEY_COLOR = 'color-theme'
const STORAGE_KEY_MODE = 'mode'
const STORAGE_KEY_CUSTOM = 'custom-theme-colors'
const TRANSITION_DURATION = 300

function applyTheme(
    colorTheme: ColorTheme | 'custom',
    mode: Mode,
    customColors: CustomThemeColors | null
) {
    if (typeof document === 'undefined') return

    const el = document.documentElement
    el.className = ''

    if (colorTheme === 'custom') {
        el.classList.add('custom-theme')
        if (customColors) {
            el.style.setProperty('--custom-primary', customColors.primary)
            el.style.setProperty('--custom-accent', customColors.accent)
        }
    } else {
        el.classList.add(colorTheme)
        el.style.removeProperty('--custom-primary')
        el.style.removeProperty('--custom-accent')
    }

    if (mode === 'dark') {
        el.classList.add('dark')
    }
}

function getSavedColorTheme(): ColorTheme | 'custom' {
    if (typeof window === 'undefined') return 'nvest'
    try {
        const saved = localStorage.getItem(STORAGE_KEY_COLOR)
        if (saved === 'custom') return 'custom'
        return saved && COLOR_THEMES.includes(saved as ColorTheme)
            ? (saved as ColorTheme)
            : 'nvest'
    } catch {
        return 'nvest'
    }
}

function getSavedMode(): Mode {
    if (typeof window === 'undefined') return 'light'
    try {
        const saved = localStorage.getItem(STORAGE_KEY_MODE)
        return saved === 'dark' ? 'dark' : 'light'
    } catch {
        return 'light'
    }
}

function getSavedCustomColors(): CustomThemeColors | null {
    if (typeof window === 'undefined') return null
    try {
        const saved = localStorage.getItem(STORAGE_KEY_CUSTOM)
        if (!saved) return null
        const parsed = JSON.parse(saved)
        if (parsed?.primary && parsed?.accent) return parsed
        return null
    } catch {
        return null
    }
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [colorTheme, setColorThemeState] = useState<ColorTheme | 'custom'>(
        getSavedColorTheme
    )
    const [mode, setModeState] = useState<Mode>(getSavedMode)
    const [customColors, setCustomColorsState] =
        useState<CustomThemeColors | null>(getSavedCustomColors)
    const [isTransitioning, setIsTransitioning] = useState(false)
    const timeoutRef = useRef<number | null>(null)

    const startTransition = useCallback(() => {
        if (timeoutRef.current !== null) clearTimeout(timeoutRef.current)
        setIsTransitioning(true)
        timeoutRef.current = window.setTimeout(() => {
            setIsTransitioning(false)
            timeoutRef.current = null
        }, TRANSITION_DURATION)
    }, [])

    const setColorTheme = useCallback(
        (theme: ColorTheme | 'custom') => {
            startTransition()
            setColorThemeState(theme)
            try {
                localStorage.setItem(STORAGE_KEY_COLOR, theme)
            } catch {
                // Silently fail if localStorage is blocked
            }
        },
        [startTransition]
    )

    const setMode = useCallback(
        (newMode: Mode) => {
            startTransition()
            setModeState(newMode)
            try {
                localStorage.setItem(STORAGE_KEY_MODE, newMode)
            } catch {
                // Silently fail if localStorage is blocked
            }
        },
        [startTransition]
    )

    const toggleMode = useCallback(() => {
        setMode(mode === 'light' ? 'dark' : 'light')
    }, [mode, setMode])

    const setCustomColors = useCallback(
        (colors: CustomThemeColors) => {
            startTransition()
            setCustomColorsState(colors)
            try {
                localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(colors))
            } catch {
                // Silently fail if localStorage is blocked
            }
        },
        [startTransition]
    )

    useEffect(() => {
        applyTheme(colorTheme, mode, customColors)
    }, [colorTheme, mode, customColors])

    useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) clearTimeout(timeoutRef.current)
        }
    }, [])

    return (
        <ThemeContext.Provider
            value={{
                colorTheme,
                mode,
                customColors,
                setColorTheme,
                setMode,
                toggleMode,
                setCustomColors,
                isTransitioning,
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}
