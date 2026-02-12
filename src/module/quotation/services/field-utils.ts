/**
 * Product Configuration Field Utilities
 * Field type detection, default value evaluation, and formula parsing
 */
import type {
    ProductConfig,
    ProductKeyword,
    ProductKeywordValue,
    WizardStepConfig,
} from './types'

// ============================================
// SECTION HELPERS
// ============================================

/** Get all unique section names from keywords */
export function getAllSections(config: ProductConfig): string[] {
    const sections = new Set<string>()
    config.keywords.forEach((k) => {
        if (k.keywordsection) sections.add(k.keywordsection)
    })
    return Array.from(sections)
}

/** Get fields for a specific section (supports multiple section names) */
export function getSectionFields(
    config: ProductConfig,
    sectionNames: string | string[],
    options?: {
        excludeRepeaters?: boolean
        excludeOutputs?: boolean
        excludeParentedFields?: boolean
        excludeAddons?: boolean
    }
): ProductKeyword[] {
    const sections = Array.isArray(sectionNames) ? sectionNames : [sectionNames]
    const opts = {
        excludeRepeaters: true,
        excludeOutputs: true,
        excludeParentedFields: false,
        excludeAddons: false,
        ...options,
    }

    const result: ProductKeyword[] = []
    for (const section of sections) {
        const fields = config.keywordsBySection?.get(section) ?? []
        for (const k of fields) {
            if (opts.excludeRepeaters && k.keywordtype === 'Repeater') continue
            if (opts.excludeOutputs) {
                const io = k.inputoroutput?.toUpperCase()
                if (io !== 'I' && io !== 'INPUT') continue
            }
            if (opts.excludeParentedFields && k.parentkeyword) continue
            if (opts.excludeAddons && k.addonstype === 'ADDON') continue
            result.push(k)
        }
    }
    // Single section: already pre-sorted; multiple: need global sort
    if (sections.length > 1) {
        result.sort((a, b) => a.keysequence - b.keysequence)
    }
    return result
}

/** Get root-level fields (no parent) for a section */
export function getRootFields(
    config: ProductConfig,
    sectionNames: string | string[]
): ProductKeyword[] {
    return getSectionFields(config, sectionNames, {
        excludeParentedFields: true,
    })
}

/** Get child fields for a parent keyword */
export function getChildFields(
    config: ProductConfig,
    parentKeyword: string
): ProductKeyword[] {
    const children = config.keywordsByParent?.get(parentKeyword) ?? []
    // Already pre-sorted by keysequence from the index
    return children.filter((k) => {
        if (k.keywordtype === 'Repeater') return false
        const io = k.inputoroutput?.toUpperCase()
        if (io !== 'I' && io !== 'INPUT') return false
        return true
    })
}

// ============================================
// FIELD TYPE DETECTION
// ============================================

export function isYesNoField(field: ProductKeyword): boolean {
    // Explicit Y/N type indicators — always trust
    if (field.keyworddatatype === 'YESNO') return true
    if (field.keywordtype === 'YesNo') return true

    // If keywordtype explicitly indicates a non-Y/N type, name patterns don't apply
    const kwType = (field.keywordtype ?? '').toLowerCase()
    const explicitNonYesNoTypes = [
        'string',
        'textbox',
        'date',
        'daterange',
        'integer',
        'decimal',
        'number',
        'textarea',
        'list',
    ]
    if (explicitNonYesNoTypes.includes(kwType)) return false

    // Name-based heuristics — only when keywordtype is ambiguous/empty
    return (
        field.keyword.startsWith('HAS') ||
        field.keyword.startsWith('IS') ||
        field.keyword.endsWith('FLAG') ||
        field.keyword.includes('AFFECTED')
    )
}

export function isCurrencyField(field: ProductKeyword): boolean {
    return (
        field.keyworddatatype === 'CURRENCY' ||
        field.keyworddatatype === 'DECIMAL' ||
        field.keyword.endsWith('_SI') ||
        field.keyword.endsWith('_AMOUNT') ||
        field.keyword.endsWith('_VALUE') ||
        field.keyword.endsWith('_PRICE') ||
        field.keyword.includes('_CVRAMT')
    )
}

export function isDateField(field: ProductKeyword): boolean {
    return (
        field.keyworddatatype === 'DATE' ||
        field.keyword.endsWith('_DATE') ||
        field.keyword.includes('DATE')
    )
}

export function isTextareaField(field: ProductKeyword): boolean {
    return (
        field.keyworddatatype === 'TEXTAREA' ||
        field.keywordtype === 'Textarea' ||
        field.keyword.includes('DESCRIPTION') ||
        field.keyword.includes('DETAILS') ||
        field.keyword.includes('NOTES') ||
        field.keyword.includes('CONDITION') ||
        field.keyword.includes('ARRANGEMENT') ||
        field.keyword.includes('PRECAUTIONS')
    )
}

export function isDateRangeField(field: ProductKeyword): boolean {
    return field.keywordtype === 'DateRange'
}

export function isGenderField(field: ProductKeyword): boolean {
    const kw = field.keyword?.toUpperCase() ?? ''
    return kw.includes('GENDER') || kw === 'SEX' || kw.endsWith('_SEX')
}

export function isCalculatedAgeField(field: ProductKeyword): boolean {
    const kw = field.keyword?.toUpperCase() ?? ''
    const parent = field.parentkeyword?.toUpperCase() ?? ''
    return kw.includes('AGE') && parent.includes('DOB')
}

/** Field UI type union */
export type FieldUIType =
    | 'select'
    | 'yesno'
    | 'currency'
    | 'date'
    | 'daterange'
    | 'textarea'
    | 'number'
    | 'integer'
    | 'text'
    | 'gender'
    | 'calculatedAge'

/**
 * Determine the UI component type for a field
 *
 * Priority:
 * 1. Y/N patterns (name-based)
 * 2. Calculated age (AGE + DOB parent)
 * 3. Gender with options
 * 4. Y/N option values → toggle
 * 5. Regular dropdown (3+ options)
 * 6. Datasource-based dropdown
 * 7. keywordtype: Date, DateRange, Integer, Decimal
 * 8. Currency/textarea patterns
 * 9. Default: text
 */
export function getFieldUIType(
    field: ProductKeyword,
    hasOptions: boolean,
    options?: ProductKeywordValue[]
): FieldUIType {
    if (isYesNoField(field)) return 'yesno'
    if (isCalculatedAgeField(field)) return 'calculatedAge'
    if (isGenderField(field) && hasOptions) return 'gender'

    // Check if options are Y/N values → render as toggle
    if (hasOptions && options) {
        const values = options.map((o) => o.keywordvalue?.toUpperCase() ?? '')
        const isYNOptions =
            values.length === 2 &&
            ((values.includes('Y') && values.includes('N')) ||
                (values.includes('YES') && values.includes('NO')))
        if (isYNOptions) return 'yesno'

        return 'select'
    }

    if (hasOptions) return 'select'

    // Datasource-based dropdown
    if (field.chkfieldsource && field.fieldvaluedata?.length) return 'select'
    if (field.keywordtype === 'List') return 'select'

    const kwType = (field.keywordtype ?? '').toLowerCase()

    if (kwType === 'daterange') return 'daterange'
    if (kwType === 'date') return 'date'
    if (kwType === 'integer') return 'integer'
    if (kwType === 'decimal' || kwType === 'number') {
        const dataType = (field.keyworddatatype ?? '').toLowerCase()
        if (dataType === 'integer') return 'integer'
        return 'number'
    }

    if (isCurrencyField(field)) return 'currency'
    if (isTextareaField(field)) return 'textarea'

    return 'text'
}

/** Parse metadata JSON from a keyword */
export function parseKeywordMetadata(
    field: ProductKeyword
): Record<string, unknown> {
    if (!field.metadata) return {}
    try {
        return typeof field.metadata === 'string'
            ? JSON.parse(field.metadata)
            : field.metadata
    } catch {
        return {}
    }
}

/** Get fields that have calculation formulas */
export function getCalculatedFields(config: ProductConfig): ProductKeyword[] {
    return config.keywords.filter((k) => {
        const meta = parseKeywordMetadata(k)
        return meta.formula || meta.calculation
    })
}

// ============================================
// FORMULA EVALUATION
// ============================================

/**
 * Evaluate an expression formula with form data
 * - @KEYWORD → quoted string replacement
 * - {KEYWORD} → numeric replacement
 * - Supports ternary conditionals
 */
export function evaluateFormula(
    formula: string,
    formData: Record<string, string | number>
): string | number {
    try {
        let expression = formula

        // Replace @KEYWORD with quoted string values
        const atRefs = formula.match(/@([A-Z][A-Z0-9_]*)/g) || []
        atRefs.forEach((ref) => {
            const fieldName = ref.substring(1)
            const value = String(formData[fieldName] || '')
            expression = expression.replace(ref, `'${value}'`)
        })

        // Replace {KEYWORD} with numeric values
        const braceRefs = formula.match(/\{([A-Z][A-Z0-9_]*)\}/g) || []
        braceRefs.forEach((ref) => {
            const fieldName = ref.replace(/[{}]/g, '')
            const value =
                parseFloat(
                    String(formData[fieldName] || '0').replace(/[^\d.-]/g, '')
                ) || 0
            expression = expression.replace(ref, String(value))
        })

        return new Function(`return ${expression}`)()
    } catch {
        return ''
    }
}

/**
 * Evaluate a date formula
 *
 * Supported syntax:
 * - TODAY() or TODAY(+/-N)                  → Legacy
 * - DATE(TODAY)                             → Current date
 * - DATE(2025-01-01, +6M)                  → Specific date + offset
 * - DATE(@POLICYSTARTDATE, +@PR_PT Y, -1D) → Field reference + field offset
 *
 * Returns YYYY-MM-DD string, or null if not a date formula
 */
export function evaluateDateFormula(
    formula: string,
    formData?: Record<string, string | number>
): string | null {
    const trimmed = formula.trim()

    // Legacy: TODAY() or TODAY(+/-N)
    const legacyMatch = trimmed.match(/^TODAY\(([+-]?\d+)?\)$/i)
    if (legacyMatch) {
        const offset = parseInt(legacyMatch[1] || '0', 10)
        const date = new Date()
        date.setDate(date.getDate() + offset)
        return formatLocalDate(date)
    }

    // New syntax: DATE(base, operations...)
    const dateMatch = trimmed.match(/^DATE\((.+)\)$/i)
    if (!dateMatch) return null

    const args = dateMatch[1].split(',').map((s) => s.trim())
    if (args.length === 0) return null

    // Parse base date
    const baseArg = args[0]
    let date: Date

    if (baseArg.toUpperCase() === 'TODAY') {
        date = new Date()
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(baseArg)) {
        date = new Date(baseArg + 'T00:00:00')
    } else if (baseArg.startsWith('@')) {
        const fieldName = baseArg.substring(1)
        const fieldValue = formData ? String(formData[fieldName] || '') : ''
        if (!fieldValue || !/^\d{4}-\d{2}-\d{2}/.test(fieldValue)) {
            date = new Date()
        } else {
            date = new Date(fieldValue.substring(0, 10) + 'T00:00:00')
        }
    } else {
        return null
    }

    // Apply operations: +/-N Y/M/D or +/-@FIELD Y/M/D
    for (let i = 1; i < args.length; i++) {
        const op = args[i].trim()
        const opMatch = op.match(/^([+-])(\d+|@[A-Z][A-Z0-9_]*)\s*([YMD])$/i)
        if (!opMatch) continue

        const sign = opMatch[1] === '+' ? 1 : -1
        const valueStr = opMatch[2]
        const unit = opMatch[3].toUpperCase()

        let value: number
        if (valueStr.startsWith('@')) {
            const fieldName = valueStr.substring(1)
            value = formData
                ? parseInt(String(formData[fieldName] || '0'), 10)
                : 0
        } else {
            value = parseInt(valueStr, 10)
        }

        const delta = sign * value
        switch (unit) {
            case 'Y':
                date.setFullYear(date.getFullYear() + delta)
                break
            case 'M':
                date.setMonth(date.getMonth() + delta)
                break
            case 'D':
                date.setDate(date.getDate() + delta)
                break
        }
    }

    return formatLocalDate(date)
}

function formatLocalDate(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

// ============================================
// DEFAULT VALUE EVALUATION
// ============================================

export interface DefaultValueOption {
    value: string
    label: string
    defaultSelected?: boolean
}

/**
 * Unified default value evaluation — single source of truth
 *
 * Priority:
 * 1. defaultselected in options
 * 2. Date formulas: TODAY(), DATE(...)
 * 3. Conditional formulas: @FIELD == 'X' ? 'Y' : 'N'
 *    - Result can itself be a date formula
 * 4. Field reference formulas: @FIELD, {FIELD}
 * 5. Static defaultvalue
 * 6. Y/N fields default to 'N'
 */
export function evaluateDefaultValue(
    field: ProductKeyword,
    options: DefaultValueOption[],
    formData?: Record<string, string | number>
): string {
    // 1. Check defaultselected in options
    const defaultOpt = options.find((o) => o.defaultSelected)
    if (defaultOpt) return defaultOpt.value

    // 2. Process field.defaultvalue if present
    if (field.defaultvalue) {
        // 2a. Pure date formulas
        const dateValue = evaluateDateFormula(field.defaultvalue, formData)
        if (dateValue) return dateValue

        // 2b. Conditional formulas (ternary, equality checks)
        const isConditionalFormula = /==|!=|\?.*:/.test(field.defaultvalue)
        if (isConditionalFormula) {
            if (formData) {
                try {
                    const result = String(
                        evaluateFormula(field.defaultvalue, formData)
                    )
                    // Result might be a date formula
                    const resultDateValue = evaluateDateFormula(
                        result,
                        formData
                    )
                    if (resultDateValue) return resultDateValue
                    return result
                } catch {
                    return ''
                }
            }
            return ''
        }

        // 2c. Field reference formulas
        const isFieldRefFormula = /@[A-Z][A-Z0-9_]*|\{[A-Z][A-Z0-9_]*\}/.test(
            field.defaultvalue
        )
        if (isFieldRefFormula) {
            if (formData) {
                try {
                    const result = String(
                        evaluateFormula(field.defaultvalue, formData)
                    )
                    const resultDateValue = evaluateDateFormula(
                        result,
                        formData
                    )
                    if (resultDateValue) return resultDateValue
                    return result
                } catch {
                    return ''
                }
            }
            return ''
        }

        // 2d. Static default value
        return field.defaultvalue
    }

    // 3. Y/N option defaults
    if (options.length === 2) {
        const values = options.map((o) => o.value?.toUpperCase() ?? '')
        const isYNOptions =
            (values.includes('Y') && values.includes('N')) ||
            (values.includes('YES') && values.includes('NO'))
        if (isYNOptions) {
            const noOption = options.find(
                (o) =>
                    o.value?.toUpperCase() === 'N' ||
                    o.value?.toUpperCase() === 'NO'
            )
            return noOption?.value ?? 'N'
        }
    }

    // 4. Y/N field name pattern default
    if (isYesNoField(field)) return 'N'

    return ''
}

// ============================================
// WIZARD STEP HELPERS
// ============================================

/** Get wizard steps from API-provided keyword metadata */
export function getWizardSteps(config: ProductConfig): WizardStepConfig[] {
    const stepConfigKeyword =
        config.keywordMap?.get('WIZARD_STEPS') ??
        config.keywordMap?.get('STEP_CONFIG')

    if (stepConfigKeyword?.metadata) {
        try {
            const meta = parseKeywordMetadata(stepConfigKeyword)
            if (Array.isArray(meta.steps)) {
                return meta.steps as WizardStepConfig[]
            }
        } catch {
            // Parsing failed
        }
    }

    return []
}

/** Get fields for a wizard step */
export function getStepFields(
    config: ProductConfig,
    step: WizardStepConfig
): ProductKeyword[] {
    if (step.sections.length === 0) return []
    return getSectionFields(config, step.sections)
}
