import type { ColorTheme } from '@/context/theme'

export interface ThemeCardData {
    id: ColorTheme
    name: string
    description: string
    badge?: string
    primarySwatches: string[]
    accentSwatches: string[]
}

export const THEME_CARDS: ThemeCardData[] = [
    {
        id: 'nvest',
        name: 'Nvest',
        description: 'Nvest brand theme',
        badge: 'Your Brand',
        primarySwatches: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
        accentSwatches: ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa'],
    },
    {
        id: 'navy-blue',
        name: 'Navy Blue',
        description: 'Traditional corporate',
        primarySwatches: ['#1e3a5f', '#234b78', '#2d5f96', '#3a7bc8'],
        accentSwatches: ['#e67e22', '#f39c12', '#f5b041', '#f8c471'],
    },
    {
        id: 'indigo',
        name: 'Indigo',
        description: 'Modern fintech',
        primarySwatches: ['#3730a3', '#4338ca', '#4f46e5', '#6366f1'],
        accentSwatches: ['#be185d', '#db2777', '#ec4899', '#f472b6'],
    },
    {
        id: 'emerald',
        name: 'Emerald',
        description: 'Growth & prosperity',
        primarySwatches: ['#065f46', '#047857', '#059669', '#10b981'],
        accentSwatches: ['#d97706', '#f59e0b', '#fbbf24', '#fcd34d'],
    },
    {
        id: 'teal',
        name: 'Teal',
        description: 'Fresh & approachable',
        primarySwatches: ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4'],
        accentSwatches: ['#ea580c', '#f97316', '#fb923c', '#fdba74'],
    },
    {
        id: 'slate',
        name: 'Slate',
        description: 'Modern minimal',
        primarySwatches: ['#334155', '#475569', '#64748b', '#94a3b8'],
        accentSwatches: ['#0891b2', '#06b6d4', '#22d3ee', '#67e8f9'],
    },
    {
        id: 'violet',
        name: 'Violet',
        description: 'Creative & bold',
        primarySwatches: ['#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa'],
        accentSwatches: ['#dc2626', '#ef4444', '#f87171', '#fca5a5'],
    },
]

export interface PresetColor {
    label: string
    value: string
    hex: string
}

export const PRIMARY_PRESETS: PresetColor[] = [
    { label: 'Red', value: 'oklch(0.50 0.22 25)', hex: '#dc2626' },
    { label: 'Orange', value: 'oklch(0.55 0.20 50)', hex: '#ea580c' },
    { label: 'Amber', value: 'oklch(0.60 0.18 80)', hex: '#d97706' },
    { label: 'Green', value: 'oklch(0.45 0.15 155)', hex: '#059669' },
    { label: 'Teal', value: 'oklch(0.50 0.13 195)', hex: '#0d9488' },
    { label: 'Cyan', value: 'oklch(0.55 0.15 210)', hex: '#0891b2' },
    { label: 'Blue', value: 'oklch(0.45 0.18 250)', hex: '#2563eb' },
    { label: 'Indigo', value: 'oklch(0.40 0.16 280)', hex: '#4f46e5' },
    { label: 'Violet', value: 'oklch(0.50 0.22 300)', hex: '#7c3aed' },
    { label: 'Pink', value: 'oklch(0.55 0.22 340)', hex: '#db2777' },
    { label: 'Slate', value: 'oklch(0.35 0.02 250)', hex: '#475569' },
    { label: 'Charcoal', value: 'oklch(0.25 0 0)', hex: '#1f2937' },
]

export const ACCENT_PRESETS: PresetColor[] = [
    { label: 'Red', value: 'oklch(0.60 0.22 25)', hex: '#ef4444' },
    { label: 'Orange', value: 'oklch(0.68 0.19 45)', hex: '#f97316' },
    { label: 'Amber', value: 'oklch(0.72 0.17 80)', hex: '#f59e0b' },
    { label: 'Green', value: 'oklch(0.55 0.18 150)', hex: '#10b981' },
    { label: 'Teal', value: 'oklch(0.60 0.14 195)', hex: '#14b8a6' },
    { label: 'Cyan', value: 'oklch(0.65 0.15 210)', hex: '#06b6d4' },
    { label: 'Blue', value: 'oklch(0.55 0.20 250)', hex: '#3b82f6' },
    { label: 'Indigo', value: 'oklch(0.50 0.18 280)', hex: '#6366f1' },
    { label: 'Violet', value: 'oklch(0.60 0.22 300)', hex: '#8b5cf6' },
    { label: 'Pink', value: 'oklch(0.65 0.22 340)', hex: '#ec4899' },
    { label: 'Coral', value: 'oklch(0.68 0.18 25)', hex: '#fb7185' },
    { label: 'Gold', value: 'oklch(0.72 0.17 85)', hex: '#fbbf24' },
]
