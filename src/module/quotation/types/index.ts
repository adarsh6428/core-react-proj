/**
 * Quotation module types — wizard step definitions and related types
 */

export interface StepDefinition {
    id: number
    /** Unique key for URL/lookup (e.g. 'policyinfo', 'proposer') */
    key: string
    name: string
    /** Section names from API that map to this step */
    sections: string[]
    icon?: string
    description?: string
    /** Step category for UI grouping */
    category?: 'data' | 'process' | 'completion'
}

export interface StepButtonConfig {
    nextLabel?: string
    submitLabel?: string
    hideNextButton?: boolean | ((formData: Record<string, string>) => boolean)
    hidePrevButton?: boolean | ((formData: Record<string, string>) => boolean)
}

export interface ValidationResult {
    valid: boolean
    message?: string
    errorFields?: Set<string>
}

export interface WizardConfig {
    lob: string
    sublob: string
    productId: string
    productName: string
    companycode: string
}
