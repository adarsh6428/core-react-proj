/**
 * LifeQuoteWizard — Life LOB quotation wizard
 *
 * Thin wrapper composing BaseQuoteWizard + Life config.
 * All form state is managed by BaseQuoteWizard — this component only
 * defines steps and step rendering.
 */
import { useEffect, type ReactNode } from 'react'

import { BaseQuoteWizard } from '../components/base-quote-wizard'
import { ConfigLoadingSpinner } from '../components/config-loading-spinner'
import { DynamicSectionRenderer } from '../components/dynamic-section-renderer'
import { Section } from '../components/section'
import { StepHeader } from '../components/step-header'
import { LIFE_STEPS } from '../config/life-config'
import { useProductConfig, ProductConfigProvider } from '../context'
import { CoverageStep } from '../steps/coverage-step'
import { PremiumStep } from '../steps/premium-step'
import { ProposerInfoStep } from '../steps/proposer-info-step'
import { ReviewStep } from '../steps/review-step'
import type { WizardConfig } from '../types'

type FormValues = Record<string, string>

interface LifeQuoteWizardProps {
    config: WizardConfig
}

function LifeQuoteContent({ config }: LifeQuoteWizardProps) {
    const {
        config: productConfig,
        loading,
        error,
        loadConfig,
    } = useProductConfig()

    // Load product config on mount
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

    if (!productConfig) return <ConfigLoadingSpinner />

    const renderStep = (
        stepId: number,
        formData: FormValues,
        updateFormData: (updates: FormValues) => void,
        errorFields: Set<string>,
        setCurrentStep: (step: number) => void,
        readOnly?: boolean
    ): ReactNode => {
        switch (stepId) {
            case 1:
                return (
                    <ProposerInfoStep
                        formData={formData}
                        updateFormData={updateFormData}
                        errorFields={errorFields}
                        readOnly={readOnly}
                        sections={[
                            'PROPOSERSECTION',
                            'LIFEASSURED',
                            'INSUREDSECTION',
                        ]}
                    />
                )
            case 2:
                return (
                    <CoverageStep
                        formData={formData}
                        updateFormData={updateFormData}
                        errorFields={errorFields}
                        readOnly={readOnly}
                        sections={[
                            'COVERAGESECTION',
                            'ADDITIONALSECTION',
                            'INVESTMENTSECTION',
                            'PREMIUMSECTION',
                        ]}
                    />
                )
            case 3:
                return (
                    <div className="space-y-4">
                        <StepHeader
                            title="History"
                            subtitle="Policy and medical history"
                        />
                        <Section title="Previous Policy">
                            <DynamicSectionRenderer
                                sections={[
                                    'PREVIOUSPOLICYSECTION',
                                    'MEDICALHISTORY',
                                ]}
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
            case 4:
                return (
                    <PremiumStep
                        formData={formData}
                        updateFormData={updateFormData}
                        errorFields={errorFields}
                        readOnly={readOnly}
                    />
                )
            case 5:
                return (
                    <ReviewStep
                        formData={formData}
                        updateFormData={updateFormData}
                        onEditStep={setCurrentStep}
                        steps={LIFE_STEPS}
                        readOnly={readOnly}
                    />
                )
            default:
                return null
        }
    }

    return (
        <BaseQuoteWizard
            config={config}
            steps={LIFE_STEPS}
            renderStep={renderStep}
        />
    )
}

export function LifeQuoteWizard(props: LifeQuoteWizardProps) {
    return (
        <ProductConfigProvider>
            <LifeQuoteContent {...props} />
        </ProductConfigProvider>
    )
}
