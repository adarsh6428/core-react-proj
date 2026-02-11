/**
 * PolicyInfoStep — Policy configuration (dates, type, tenure)
 *
 * All fields come dynamically from GetProductInitialData API.
 * Section name: POLICYBASICINFO (configurable per LOB)
 */
import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { useProductConfig } from '../context'
import { useStepFieldHandler } from '../hooks/use-step-field-handler'

type FormValues = Record<string, string>

const DEFAULT_SECTIONS = ['POLICYBASICINFO']

interface PolicyInfoStepProps {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    errorFields?: Set<string>
    readOnly?: boolean
    sections?: string[]
}

export function PolicyInfoStep({
    formData,
    updateFormData,
    errorFields,
    readOnly = false,
    sections = DEFAULT_SECTIONS,
}: PolicyInfoStepProps) {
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
                title="Policy Information"
                subtitle="Configure policy dates and coverage type"
            />

            <Section title="Policy Configuration">
                {hasFields ? (
                    <DynamicSectionRenderer
                        sections={sections}
                        values={values}
                        onChange={handleFieldChange}
                        columns={3}
                        errorFields={errorFields}
                        readOnly={readOnly}
                    />
                ) : (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                        No fields configured for policy section.
                    </p>
                )}
            </Section>
        </div>
    )
}
