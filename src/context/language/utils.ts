import type { Direction } from './types'

const RTL_LANGUAGES = new Set<string>(['ar', 'he', 'fa', 'ur'])

export function getDirection(lang: string): Direction {
    return RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr'
}

export function applyDirection(dir: Direction) {
    document.documentElement.dir = dir
}
