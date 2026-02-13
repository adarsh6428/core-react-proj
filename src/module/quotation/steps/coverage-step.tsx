/**
 * CoverageStep — Coverage selection and sum insured
 *
 * Renders coverage section fields from GetProductInitialData API.
 * Supports addon toggles and per-coverage fields.
 * Section names: COVERAGESECTION, COVERSECTION (configurable per LOB)
 */
import { useMemo } from 'react'

import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { CoverageSummaryCard } from '../components/coverage-summary-card'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { useProductConfig } from '../context'
import { useStepFieldHandler } from '../hooks/use-step-field-handler'

type FormValues = Record<string, string>

const DEFAULT_SECTIONS = ['COVERAGESECTION', 'COVERSECTION']

interface CoverageStepProps {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    errorFields?: Set<string>
    readOnly?: boolean
    sections?: string[]
}

export function CoverageStep({
    formData,
    updateFormData,
    errorFields,
    readOnly = false,
    sections = DEFAULT_SECTIONS,
}: CoverageStepProps) {
    const { config, getCoverageSections, getSectionFields } = useProductConfig()
    const { handleFieldChange, values } = useStepFieldHandler({
        formData,
        updateFormData,
        errorFields,
        readOnly,
    })

    // Get coverage sections from parsed config metadata
    const coverageSections = useMemo(
        () => (config ? getCoverageSections() : []),
        [config, getCoverageSections]
    )

    if (!config) return <ConfigLoadingSpinner />

    const fields = getSectionFields(sections)
    const hasFields = fields.length > 0
    const hasCoverageSections = coverageSections.length > 0

    return (
        <div className="space-y-4">
            <StepHeader
                title="Coverage Selection"
                subtitle="Choose coverage types and configure sum insured"
            />

            {/* Coverage section cards (from COVERSECTION metadata) */}
            {hasCoverageSections && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {coverageSections.map((cs) => (
                        <CoverageSummaryCard
                            key={cs.keyword}
                            coverageSection={cs}
                            isEnabled={values[cs.keyword] === 'Y'}
                            onToggle={(enabled) =>
                                handleFieldChange(
                                    cs.keyword,
                                    enabled ? 'Y' : 'N'
                                )
                            }
                            isMandatory={cs.isMandatory}
                            readOnly={readOnly}
                        />
                    ))}
                </div>
            )}

            {/* Dynamic fields for coverage sections */}
            {hasFields && (
                <Section title="Coverage Details">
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

            {!hasFields && !hasCoverageSections && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    No coverage fields configured.
                </p>
            )}
        </div>
    )
}
