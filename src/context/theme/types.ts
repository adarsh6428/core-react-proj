export const COLOR_THEMES = [
    'nvest',
    'navy-blue',
    'indigo',
    'emerald',
    'teal',
    'slate',
    'violet',
] as const

export type ColorTheme = (typeof COLOR_THEMES)[number]

export type Mode = 'light' | 'dark'

export interface CustomThemeColors {
    primary: string
    accent: string
}

export interface ThemeContextValue {
    colorTheme: ColorTheme | 'custom'
    mode: Mode
    customColors: CustomThemeColors | null
    setColorTheme: (theme: ColorTheme | 'custom') => void
    setMode: (mode: Mode) => void
    toggleMode: () => void
    setCustomColors: (colors: CustomThemeColors) => void
    isTransitioning: boolean
}
