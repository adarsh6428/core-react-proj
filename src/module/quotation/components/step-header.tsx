/**
 * StepHeader — Title + subtitle for wizard step pages
 */
import { memo } from 'react'

interface StepHeaderProps {
    title: string
    subtitle?: string
}

export const StepHeader = memo(function StepHeader({
    title,
    subtitle,
}: StepHeaderProps) {
    return (
        <div>
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            {subtitle && (
                <p className="text-sm text-muted-foreground mt-0.5">
                    {subtitle}
                </p>
            )}
        </div>
    )
})
