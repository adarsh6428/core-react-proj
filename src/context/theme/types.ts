export const THEMES = ['light', 'dark', 'system'] as const

export type Theme = (typeof THEMES)[number]

export interface ThemeContextValue {
    theme: Theme
    resolvedTheme: 'light' | 'dark'
    setTheme: (theme: Theme) => void
}
