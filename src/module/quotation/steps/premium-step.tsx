/**
 * PremiumStep — Premium inputs and breakdown display
 *
 * Renders premium-related fields from API and shows a premium breakdown
 * using the productcoveragemap from config.
 * Section names: PREMIUMSECTION (configurable per LOB)
 */
import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { PremiumBreakdown } from '../components/premium-breakdown'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { useProductConfig } from '../context'
import { useStepFieldHandler } from '../hooks/use-step-field-handler'

type FormValues = Record<string, string>

const DEFAULT_SECTIONS = ['PREMIUMSECTION']

interface PremiumStepProps {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    errorFields?: Set<string>
    readOnly?: boolean
    sections?: string[]
}

export function PremiumStep({
    formData,
    updateFormData,
    errorFields,
    readOnly = false,
    sections = DEFAULT_SECTIONS,
}: PremiumStepProps) {
    const { config, getSectionFields } = useProductConfig()
    const { handleFieldChange, values } = useStepFieldHandler({
        formData,
        updateFormData,
        errorFields,
        readOnly,
    })

    if (!config) return <ConfigLoadingSpinner />

    const fields = getSectionFields(sections)
    const hasFields = fields.length > 0

    return (
        <div className="space-y-4">
            <StepHeader
                title="Premium Calculation"
                subtitle="Review premium inputs and calculated breakdown"
            />

            {hasFields && (
                <Section title="Premium Inputs">
                    <DynamicSectionRenderer
                        sections={sections}
                        values={values}
                        onChange={handleFieldChange}
                        onBatchChange={updateFormData}
                        columns={3}
                        errorFields={errorFields}
                        readOnly={readOnly}
                    />
                </Section>
            )}

            <PremiumBreakdown formData={values} />
        </div>
    )
}
