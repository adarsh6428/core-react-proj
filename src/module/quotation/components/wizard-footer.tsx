/**
 * WizardFooter — Step navigation with prev/next/submit buttons
 */
import { Button } from '@nvest-solutions/common-react-components'
import { memo } from 'react'

interface WizardFooterProps {
    onPrev?: () => void
    onNext?: () => void
    onSubmit?: () => void
    currentStep: number
    totalSteps: number
    nextLabel?: string
    submitLabel?: string
    isSubmitting?: boolean
}

export const WizardFooter = memo(function WizardFooter({
    onPrev,
    onNext,
    onSubmit,
    currentStep,
    totalSteps,
    nextLabel = 'Next',
    submitLabel = 'Submit',
    isSubmitting = false,
}: WizardFooterProps) {
    return (
        <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
                Step {currentStep} of {totalSteps}
            </p>
            <div className="flex items-center gap-3">
                {onPrev && (
                    <Button variant="outlined" onClick={onPrev}>
                        Previous
                    </Button>
                )}
                {onNext && <Button onClick={onNext}>{nextLabel}</Button>}
                {onSubmit && (
                    <Button onClick={onSubmit} loading={isSubmitting}>
                        {submitLabel}
                    </Button>
                )}
            </div>
        </div>
    )
})
