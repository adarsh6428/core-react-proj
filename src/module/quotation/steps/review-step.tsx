/**
 * ReviewStep — Read-only summary of all collected data
 *
 * Renders all step sections in read-only mode so the user can verify
 * before submission. Provides an "Edit" link per section.
 */
import { Button } from '@nvest-solutions/common-react-components'
import { useMemo } from 'react'

import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { useProductConfig } from '../context'
import type { StepDefinition } from '../types'

type FormValues = Record<string, string>

interface ReviewStepProps {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    onEditStep: (stepId: number) => void
    steps: StepDefinition[]
    readOnly?: boolean
}

export function ReviewStep({
    formData,
    onEditStep,
    steps,
    readOnly = false,
}: ReviewStepProps) {
    const { config, getSectionFields } = useProductConfig()

    // Only show data-category steps that have API sections
    const reviewableSteps = useMemo(
        () =>
            steps.filter(
                (s) =>
                    (s.category === 'data' || !s.category) &&
                    s.sections.length > 0
            ),
        [steps]
    )

    if (!config) return <ConfigLoadingSpinner />

    return (
        <div className="space-y-4">
            <StepHeader
                title="Review & Submit"
                subtitle="Verify all information before submitting the quotation"
            />

            {reviewableSteps.map((step) => {
                const fields = getSectionFields(step.sections)
                if (fields.length === 0) return null

                return (
                    <Section key={step.id} title={step.name}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs text-muted-foreground uppercase tracking-wide">
                                {step.name}
                            </span>
                            {!readOnly && (
                                <Button
                                    variant="link"
                                    size="sm"
                                    onClick={() => onEditStep(step.id)}
                                >
                                    Edit
                                </Button>
                            )}
                        </div>
                        <DynamicSectionRenderer
                            sections={step.sections}
                            values={formData}
                            onChange={() => {}}
                            columns={3}
                            readOnly
                        />
                    </Section>
                )
            })}

            {reviewableSteps.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    No data to review.
                </p>
            )}
        </div>
    )
}
