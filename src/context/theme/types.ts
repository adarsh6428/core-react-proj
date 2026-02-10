export const THEMES = ['light', 'dark', 'ocean', 'forest', 'corporate'] as const

export type Theme = (typeof THEMES)[number]

export interface ThemeContextValue {
    theme: Theme
    setTheme: (theme: Theme) => void
    isTransitioning: boolean
}
