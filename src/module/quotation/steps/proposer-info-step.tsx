/**
 * ProposerInfoStep — Proposer/Insured details
 *
 * All fields come dynamically from GetProductInitialData API.
 * Section name: PROPOSERSECTION (configurable per LOB)
 */
import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { useProductConfig } from '../context'
import { useStepFieldHandler } from '../hooks/use-step-field-handler'

type FormValues = Record<string, string>

const DEFAULT_SECTIONS = ['PROPOSERSECTION']

interface ProposerInfoStepProps {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    errorFields?: Set<string>
    readOnly?: boolean
    /** Override default section names */
    sections?: string[]
}

export function ProposerInfoStep({
    formData,
    updateFormData,
    errorFields,
    readOnly = false,
    sections = DEFAULT_SECTIONS,
}: ProposerInfoStepProps) {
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
                title="Proposer Details"
                subtitle="Enter the proposer's information"
            />

            <Section title="Proposer Information">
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
                        No fields configured for proposer section.
                    </p>
                )}
            </Section>
        </div>
    )
}
