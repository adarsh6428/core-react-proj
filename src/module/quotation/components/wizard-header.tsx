/**
 * WizardHeader — Product title + subtitle + save draft button
 */
import { Button } from '@nvest-solutions/common-react-components'
import { memo } from 'react'

interface WizardHeaderProps {
    title: string
    subtitle?: string
    onSave?: () => void
    isSaving?: boolean
}

export const WizardHeader = memo(function WizardHeader({
    title,
    subtitle,
    onSave,
    isSaving = false,
}: WizardHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-xl font-semibold text-foreground">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                        {subtitle}
                    </p>
                )}
            </div>
            {onSave && (
                <Button
                    variant="outlined"
                    size="sm"
                    onClick={onSave}
                    loading={isSaving}
                >
                    Save Draft
                </Button>
            )}
        </div>
    )
})
