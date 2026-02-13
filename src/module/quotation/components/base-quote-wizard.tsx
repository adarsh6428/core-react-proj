/**
 * BaseQuoteWizard — Core wizard component for insurance quotation
 *
 * Manages:
 * - Step navigation (URL-based via ?step=N)
 * - Form state (React Hook Form in "uncontrolled-dynamic" mode)
 * - Formula re-evaluation on field changes
 * - Mandatory field validation per step
 * - Render delegation to LOB-specific step components
 */
import { Progress, Stepper } from '@nvest-solutions/common-react-components'
import {
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router'

import { useProductConfig } from '../context'
import { validateRepeaterRecords } from '../services/field-utils'
import type {
    StepButtonConfig,
    StepDefinition,
    ValidationResult,
    WizardConfig,
} from '../types'

import { WizardFooter } from './wizard-footer'
import { WizardHeader } from './wizard-header'

type FormValues = Record<string, string>

export interface BaseQuoteWizardProps {
    config: WizardConfig
    steps: StepDefinition[]
    initialFormData?: FormValues
    renderStep: (
        stepId: number,
        formData: FormValues,
        updateFormData: (updates: FormValues) => void,
        errorFields: Set<string>,
        setCurrentStep: (step: number) => void,
        readOnly?: boolean
    ) => ReactNode
    validateStep?: (stepId: number, formData: FormValues) => ValidationResult
    onSave?: (formData: FormValues) => Promise<void>
    onSubmit?: (formData: FormValues) => Promise<void>
    stepButtonConfigs?: Record<number, StepButtonConfig>
    readOnly?: boolean
}

export function BaseQuoteWizard({
    config,
    steps,
    initialFormData = {},
    renderStep,
    validateStep: customValidateStep,
    onSave,
    onSubmit,
    stepButtonConfigs,
    readOnly = false,
}: BaseQuoteWizardProps) {
    // ---- URL-based step tracking ----
    const [searchParams, setSearchParams] = useSearchParams()
    const currentStepId = parseInt(
        searchParams.get('step') || String(steps[0]?.id ?? 1),
        10
    )
    const currentStepIndex = steps.findIndex((s) => s.id === currentStepId)
    const effectiveIndex = currentStepIndex >= 0 ? currentStepIndex : 0
    const currentStep = steps[effectiveIndex]

    // ---- RHF form state ----
    const form = useForm<FormValues>({ defaultValues: initialFormData })
    const formData = form.watch()

    // ---- Product config ----
    const {
        config: productConfig,
        loading: configLoading,
        getSectionFields,
        checkFieldVisibility,
        evaluateFormula: ctxEvaluateFormula,
        getDefaultValues,
        getRepeaterChildFields,
    } = useProductConfig()

    // ---- Error tracking ----
    const [errorFields, setErrorFields] = useState<Set<string>>(new Set())

    // ---- Saving / submitting state ----
    const [isSaving, setIsSaving] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // ---- Formula dependency map ----
    // Maps formula-field keyword → Set of referenced keywords
    const formulaDepsRef = useRef<Map<string, Set<string>>>(new Map())

    useEffect(() => {
        if (!productConfig) return
        const map = new Map<string, Set<string>>()
        for (const field of productConfig.keywords) {
            if (!field.defaultvalue) continue
            const formula = field.defaultvalue
            // Only process actual formulas (contains @, {}, ==, !=, ?)
            if (!/[@{]|==|!=|\?/.test(formula)) continue
            const refs = new Set<string>()
            const atMatches = formula.match(/@(\w+)/g)
            if (atMatches) atMatches.forEach((m) => refs.add(m.slice(1)))
            const braceMatches = formula.match(/\{(\w+)\}/g)
            if (braceMatches)
                braceMatches.forEach((m) => refs.add(m.slice(1, -1)))
            if (refs.size > 0) map.set(field.keyword, refs)
        }
        formulaDepsRef.current = map
    }, [productConfig])

    // ---- Apply defaults when config loads ----
    const defaultsApplied = useRef(false)
    useEffect(() => {
        if (!productConfig || defaultsApplied.current) return
        defaultsApplied.current = true
        const defaults = getDefaultValues(undefined, form.getValues())
        Object.entries(defaults).forEach(([key, value]) => {
            const current = form.getValues(key)
            if (!current && value) {
                form.setValue(key, value)
            }
        })
    }, [productConfig, getDefaultValues, form])

    // ---- updateFormData: RHF setValue + formula re-eval + error clearing ----
    const updateFormData = useCallback(
        (updates: FormValues) => {
            const changedKeys = new Set<string>()

            // 1. Apply updates via RHF
            Object.entries(updates).forEach(([key, value]) => {
                if (value !== undefined) {
                    form.setValue(key, String(value), { shouldDirty: true })
                    changedKeys.add(key)
                }
            })

            // 2. Clear errors for updated fields
            setErrorFields((prev) => {
                const next = new Set(prev)
                let changed = false
                changedKeys.forEach((key) => {
                    if (next.has(key)) {
                        next.delete(key)
                        changed = true
                    }
                })
                return changed ? next : prev
            })

            // 3. Formula re-evaluation for dependent fields
            if (productConfig && formulaDepsRef.current.size > 0) {
                const currentValues = { ...form.getValues(), ...updates }
                const formulaUpdates: FormValues = {}

                formulaDepsRef.current.forEach((refs, keyword) => {
                    const hasChangedRef = [...refs].some((ref) =>
                        changedKeys.has(ref)
                    )
                    if (!hasChangedRef) return

                    const field = productConfig.keywordMap?.get(keyword)
                    if (!field?.defaultvalue) return

                    try {
                        const result = ctxEvaluateFormula(
                            field.defaultvalue,
                            currentValues
                        )
                        const strResult = String(result)
                        if (
                            strResult &&
                            strResult !== 'undefined' &&
                            strResult !== 'NaN' &&
                            strResult !== currentValues[keyword]
                        ) {
                            formulaUpdates[keyword] = strResult
                        }
                    } catch {
                        // Skip failed formula evaluations
                    }
                })

                if (Object.keys(formulaUpdates).length > 0) {
                    Object.entries(formulaUpdates).forEach(([key, value]) => {
                        form.setValue(key, value)
                    })
                }
            }
        },
        [form, productConfig, ctxEvaluateFormula]
    )

    // ---- Validation: check mandatory visible fields for current step ----
    const validateCurrentStep = useCallback((): Set<string> => {
        if (!productConfig || !currentStep) return new Set()

        const errors = new Set<string>()
        const stepSections = currentStep.sections
        if (stepSections.length === 0) return errors

        const fields = getSectionFields(stepSections)
        const values = form.getValues()

        for (const field of fields) {
            if (!field.ismandatory) continue
            if (!checkFieldVisibility(field.keyword, values)) continue
            const value = values[field.keyword]
            if (!value || value.trim() === '') {
                errors.add(field.keyword)
            }
        }

        // Validate repeater child fields
        const repeaterFields = getSectionFields(stepSections, {
            excludeRepeaters: false,
            excludeOutputs: true,
        }).filter((f) => f.keywordtype === 'Repeater')

        for (const rf of repeaterFields) {
            const childFields = getRepeaterChildFields(rf.keyword)
            const repeaterErrors = validateRepeaterRecords(
                rf.keyword,
                childFields,
                values
            )
            for (const errKey of repeaterErrors) {
                errors.add(errKey)
            }
        }

        return errors
    }, [
        productConfig,
        currentStep,
        getSectionFields,
        form,
        checkFieldVisibility,
        getRepeaterChildFields,
    ])

    // ---- Navigation ----
    const goToStep = useCallback(
        (stepId: number) => {
            setSearchParams({ step: String(stepId) }, { replace: true })
            window.scrollTo({ top: 0, behavior: 'smooth' })
        },
        [setSearchParams]
    )

    const handleNext = useCallback(async () => {
        // 1. Validate mandatory fields
        const errors = validateCurrentStep()
        if (errors.size > 0) {
            setErrorFields(errors)
            return
        }
        // 2. Custom validation
        if (customValidateStep) {
            const result = customValidateStep(currentStep.id, form.getValues())
            if (!result.valid) {
                if (result.errorFields) setErrorFields(result.errorFields)
                return
            }
        }
        // 3. Navigate to next step
        const nextIndex = effectiveIndex + 1
        if (nextIndex < steps.length) {
            goToStep(steps[nextIndex].id)
        }
    }, [
        validateCurrentStep,
        customValidateStep,
        currentStep,
        effectiveIndex,
        steps,
        form,
        goToStep,
    ])

    const handlePrev = useCallback(() => {
        const prevIndex = effectiveIndex - 1
        if (prevIndex >= 0) {
            goToStep(steps[prevIndex].id)
        }
    }, [effectiveIndex, steps, goToStep])

    const handleSave = useCallback(async () => {
        if (!onSave) return
        setIsSaving(true)
        try {
            await onSave(form.getValues())
        } finally {
            setIsSaving(false)
        }
    }, [form, onSave])

    const handleSubmit = useCallback(async () => {
        if (!onSubmit) return
        // Validate current step
        const errors = validateCurrentStep()
        if (errors.size > 0) {
            setErrorFields(errors)
            return
        }
        if (customValidateStep) {
            const result = customValidateStep(currentStep.id, form.getValues())
            if (!result.valid) {
                if (result.errorFields) setErrorFields(result.errorFields)
                return
            }
        }
        setIsSubmitting(true)
        try {
            await onSubmit(form.getValues())
        } finally {
            setIsSubmitting(false)
        }
    }, [form, onSubmit, validateCurrentStep, customValidateStep, currentStep])

    // ---- Stepper config (data-category steps only) ----
    const dataSteps = useMemo(
        () => steps.filter((s) => s.category === 'data' || !s.category),
        [steps]
    )

    const stepperSteps = useMemo(
        () =>
            dataSteps.map((s) => ({
                label: s.name,
                description: s.description,
            })),
        [dataSteps]
    )

    const activeStepperIndex = useMemo(
        () => dataSteps.findIndex((s) => s.id === currentStepId),
        [dataSteps, currentStepId]
    )

    // ---- Step button config resolution ----
    const currentButtonConfig = stepButtonConfigs?.[currentStep.id]
    const isFirstStep = effectiveIndex === 0
    const isLastStep = effectiveIndex === steps.length - 1

    const shouldHideNext =
        currentButtonConfig?.hideNextButton === true ||
        (typeof currentButtonConfig?.hideNextButton === 'function' &&
            currentButtonConfig.hideNextButton(formData))
    const shouldHidePrev =
        currentButtonConfig?.hidePrevButton === true ||
        (typeof currentButtonConfig?.hidePrevButton === 'function' &&
            currentButtonConfig.hidePrevButton(formData))

    // ---- Loading state ----
    if (configLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-center space-y-3">
                    <Progress
                        variant="circular"
                        mode="indeterminate"
                        aria-label="Loading product configuration"
                    />
                    <p className="text-sm text-muted-foreground">
                        Loading product configuration...
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <WizardHeader
                title={config.productName}
                subtitle={`${config.lob} / ${config.sublob}`}
                onSave={onSave ? handleSave : undefined}
                isSaving={isSaving}
            />

            {/* Progress stepper — only data-category steps */}
            {stepperSteps.length > 1 && activeStepperIndex >= 0 && (
                <div className="rounded-lg border border-border bg-background p-4">
                    <Stepper
                        steps={stepperSteps}
                        activeStep={activeStepperIndex}
                        size="sm"
                        compact={stepperSteps.length > 5}
                        showActiveLabel={stepperSteps.length > 5}
                    />
                </div>
            )}

            {/* Step content */}
            <div className="min-h-100">
                {renderStep(
                    currentStep.id,
                    formData,
                    updateFormData,
                    errorFields,
                    goToStep,
                    readOnly
                )}
            </div>

            {/* Footer navigation */}
            <WizardFooter
                onPrev={
                    !isFirstStep && !shouldHidePrev ? handlePrev : undefined
                }
                onNext={!isLastStep && !shouldHideNext ? handleNext : undefined}
                onSubmit={isLastStep && onSubmit ? handleSubmit : undefined}
                currentStep={effectiveIndex + 1}
                totalSteps={steps.length}
                nextLabel={currentButtonConfig?.nextLabel}
                submitLabel={currentButtonConfig?.submitLabel}
                isSubmitting={isSubmitting}
            />
        </div>
    )
}
