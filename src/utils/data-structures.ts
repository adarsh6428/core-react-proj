import type { ReactNode, ChangeEvent } from 'react'

// Common data structures and interfaces

export interface TabItem {
    value: string
    label: string
    content: ReactNode
}

export interface AccordionItem {
    value: string
    trigger: string
    content: string
}

export interface Option {
    value: string
    label: string
}

export interface StatCard {
    title: string
    value: string
    change: string
    icon?: ReactNode
    variant?: 'default' | 'success' | 'warning' | 'error'
}

export interface FeatureItem {
    title: string
    description: string
    icon?: ReactNode
}

export interface QuickLink {
    to: string
    title: string
    description: string
}

export interface FormData {
    [key: string]: string | boolean
}

export interface FormFieldProps {
    label: string
    name: string
    value?: string | boolean
    onChange?: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    placeholder?: string
    error?: string
    helperText?: string
    required?: boolean
}

// Factory functions for creating common data structures
export function createTabItems(items: Partial<TabItem>[]): TabItem[] {
    return items.map((item, index) => ({
        value: item.value || `tab-${index}`,
        label: item.label || `Tab ${index + 1}`,
        content: item.content || null,
    }))
}

export function createAccordionItems(
    items: Partial<AccordionItem>[]
): AccordionItem[] {
    return items.map((item, index) => ({
        value: item.value || `${index + 1}`,
        trigger: item.trigger || `Item ${index + 1}`,
        content: item.content || '',
    }))
}

export function createOptions(items: string[]): Option[] {
    return items.map((item) => ({
        value: item.toLowerCase().replace(/\s+/g, '-'),
        label: item,
    }))
}
