/**
 * QuoteWizard — Unified quotation wizard for all LOBs
 *
 * Steps are built dynamically from the product config's actual sections,
 * ensuring every section returned by the API is represented in the wizard.
 * LOBs with curated step layouts (FIRE, LIFE, etc.) use those instead.
 *
 * The generic renderStep maps step `key` to the appropriate component;
 * unknown keys fall back to DynamicSectionRenderer.
 */
import { useEffect, useMemo, type ReactNode } from 'react'

import { BaseQuoteWizard } from '../components/base-quote-wizard'
import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { buildStepsFromConfig, getStepsForLob } from '../config'
import { useProductConfig, ProductConfigProvider } from '../context'
import { CoverageStep } from '../steps/coverage-step'
import { PolicyInfoStep } from '../steps/policy-info-step'
import { PremiumStep } from '../steps/premium-step'
import { ProposerInfoStep } from '../steps/proposer-info-step'
import { ReviewStep } from '../steps/review-step'
import type { StepDefinition, WizardConfig } from '../types'

type FormValues = Record<string, string>

interface QuoteWizardProps {
    config: WizardConfig
}

function QuoteWizardContent({ config }: QuoteWizardProps) {
    const {
        config: productConfig,
        loading,
        error,
        loadConfig,
    } = useProductConfig()

    useEffect(() => {
        loadConfig(
            parseInt(config.productId, 10),
            config.lob,
            config.sublob,
            config.companycode,
            config.productName
        )
    }, [
        config.productId,
        config.lob,
        config.sublob,
        config.companycode,
        config.productName,
        loadConfig,
    ])

    // Use curated LOB steps if available, otherwise build from API data
    const steps = useMemo(() => {
        const curated = getStepsForLob(config.lob)
        if (curated) return curated
        if (productConfig) return buildStepsFromConfig(productConfig)
        return [] // still loading
    }, [config.lob, productConfig])

    if (loading) return <ConfigLoadingSpinner />

    if (error) {
        return (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
                <h3 className="text-sm font-medium text-destructive">
                    Failed to load product configuration
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{error}</p>
            </div>
        )
    }

    if (!productConfig || steps.length === 0) return <ConfigLoadingSpinner />

    const renderStep = (
        stepId: number,
        formData: FormValues,
        updateFormData: (updates: FormValues) => void,
        errorFields: Set<string>,
        setCurrentStep: (step: number) => void,
        readOnly?: boolean
    ): ReactNode => {
        const step = steps.find((s) => s.id === stepId)
        if (!step) return null

        return renderStepByKey(
            step,
            formData,
            updateFormData,
            errorFields,
            setCurrentStep,
            steps,
            readOnly
        )
    }

    return (
        <BaseQuoteWizard
            config={config}
            steps={steps}
            renderStep={renderStep}
        />
    )
}

export function QuoteWizard(props: QuoteWizardProps) {
    return (
        <ProductConfigProvider>
            <QuoteWizardContent {...props} />
        </ProductConfigProvider>
    )
}

// ============================================
// STEP KEY → COMPONENT MAPPING
// ============================================

function renderStepByKey(
    step: StepDefinition,
    formData: FormValues,
    updateFormData: (updates: FormValues) => void,
    errorFields: Set<string>,
    setCurrentStep: (step: number) => void,
    allSteps: StepDefinition[],
    readOnly?: boolean
): ReactNode {
    const { key, sections } = step

    switch (key) {
        case 'policyinfo':
        case 'projectinfo':
            return (
                <PolicyInfoStep
                    formData={formData}
                    updateFormData={updateFormData}
                    errorFields={errorFields}
                    readOnly={readOnly}
                    sections={sections}
                />
            )

        case 'coverage':
            return (
                <CoverageStep
                    formData={formData}
                    updateFormData={updateFormData}
                    errorFields={errorFields}
                    readOnly={readOnly}
                    sections={sections}
                />
            )

        case 'proposer':
            return (
                <ProposerInfoStep
                    formData={formData}
                    updateFormData={updateFormData}
                    errorFields={errorFields}
                    readOnly={readOnly}
                    sections={sections}
                />
            )

        case 'premium':
            return (
                <PremiumStep
                    formData={formData}
                    updateFormData={updateFormData}
                    errorFields={errorFields}
                    readOnly={readOnly}
                    sections={sections}
                />
            )

        case 'review':
            return (
                <ReviewStep
                    formData={formData}
                    updateFormData={updateFormData}
                    onEditStep={setCurrentStep}
                    steps={allSteps}
                    readOnly={readOnly}
                />
            )

        default:
            // Generic fallback: render all step sections dynamically
            return (
                <div className="space-y-4">
                    <StepHeader title={step.name} subtitle={step.description} />
                    <Section title={step.name}>
                        <DynamicSectionRenderer
                            sections={sections}
                            values={formData}
                            onChange={(kw, val) =>
                                updateFormData({ [kw]: val })
                            }
                            columns={3}
                            errorFields={errorFields}
                            readOnly={readOnly}
                        />
                    </Section>
                </div>
            )
    }
}
