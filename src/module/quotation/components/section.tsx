/**
 * Section — Styled container with title for grouping form fields within a wizard step
 */
import type { ReactNode } from 'react'

interface SectionProps {
    title: string
    children: ReactNode
    className?: string
}

export function Section({ title, children, className = '' }: SectionProps) {
    return (
        <div
            className={`rounded-lg border border-border bg-background p-4 space-y-4 ${className}`}
        >
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {children}
        </div>
    )
}
