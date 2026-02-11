/**
 * useStepFieldHandler — Standardized field change handler for wizard steps
 * Bridges BaseQuoteWizard's formData/updateFormData to DynamicSectionRenderer's values/onChange
 */
import { useCallback } from 'react'

type FormValues = Record<string, string>

export interface StepFieldHandlerConfig {
    formData: FormValues
    updateFormData: (updates: FormValues) => void
    errorFields?: Set<string>
    readOnly?: boolean
}

export interface StepFieldHandlerResult {
    handleFieldChange: (keyword: string, value: string) => void
    values: FormValues
    hasError: (keyword: string) => boolean
    isReadOnly: boolean
    errorFields: Set<string>
}

export function useStepFieldHandler({
    formData,
    updateFormData,
    errorFields = new Set(),
    readOnly = false,
}: StepFieldHandlerConfig): StepFieldHandlerResult {
    const handleFieldChange = useCallback(
        (keyword: string, value: string) => {
            updateFormData({ [keyword]: value })
        },
        [updateFormData]
    )

    const hasError = useCallback(
        (keyword: string) => errorFields.has(keyword),
        [errorFields]
    )

    return {
        handleFieldChange,
        values: formData,
        hasError,
        isReadOnly: readOnly,
        errorFields,
    }
}
