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
// REPEATER FLAT-KEY UTILITIES
// ============================================

/** Separator used in composite flat keys for repeater data */
export const REPEATER_KEY_SEP = '__'

/** Build the flat FormValues key for a repeater child field at a given index */
export function repeaterFlatKey(
    repeaterKeyword: string,
    index: number,
    childKeyword: string
): string {
    return `${repeaterKeyword}${REPEATER_KEY_SEP}${index}${REPEATER_KEY_SEP}${childKeyword}`
}

/** Build the flat key for the record count tracker */
export function repeaterCountKey(repeaterKeyword: string): string {
    return `${repeaterKeyword}${REPEATER_KEY_SEP}count`
}

/**
 * Reconstruct RepeaterRecord[] from flat FormValues.
 * Reads REPEATER__count for count, then REPEATER__i__CHILD for each field.
 */
export function getRepeaterRecords(
    repeaterKeyword: string,
    childFields: ProductKeyword[],
    values: Record<string, string>
): Record<string, string>[] {
    const count = parseInt(values[repeaterCountKey(repeaterKeyword)] || '0', 10)
    if (count <= 0) return []

    const records: Record<string, string>[] = []
    for (let i = 0; i < count; i++) {
        const record: Record<string, string> = {}
        for (const child of childFields) {
            record[child.keyword] =
                values[repeaterFlatKey(repeaterKeyword, i, child.keyword)] ?? ''
        }
        records.push(record)
    }
    return records
}

/**
 * Convert a RepeaterRecord[] change into a flat FormValues update batch.
 * Inverse of getRepeaterRecords — produces flat keys for the new state
 * and clears stale keys from removed records.
 */
export function flattenRepeaterRecords(
    repeaterKeyword: string,
    childFields: ProductKeyword[],
    newRecords: Record<string, string>[],
    prevCount: number
): Record<string, string> {
    const updates: Record<string, string> = {}

    updates[repeaterCountKey(repeaterKeyword)] = String(newRecords.length)

    for (let i = 0; i < newRecords.length; i++) {
        for (const child of childFields) {
            updates[repeaterFlatKey(repeaterKeyword, i, child.keyword)] =
                newRecords[i][child.keyword] ?? ''
        }
    }

    // Clear stale keys from removed records
    for (let i = newRecords.length; i < prevCount; i++) {
        for (const child of childFields) {
            updates[repeaterFlatKey(repeaterKeyword, i, child.keyword)] = ''
        }
    }

    return updates
}

/**
 * Validate mandatory repeater child fields across all records.
 * Returns composite error keys for empty mandatory fields.
 */
export function validateRepeaterRecords(
    repeaterKeyword: string,
    childFields: ProductKeyword[],
    values: Record<string, string>
): string[] {
    const count = parseInt(values[repeaterCountKey(repeaterKeyword)] || '0', 10)
    const errors: string[] = []

    for (let i = 0; i < count; i++) {
        for (const child of childFields) {
            if (!child.ismandatory) continue
            const key = repeaterFlatKey(repeaterKeyword, i, child.keyword)
            const val = values[key]
            if (!val || val.trim() === '') {
                errors.push(key)
            }
        }
    }

    return errors
}

// ============================================
// FIELD TYPE DETECTION
// ============================================

/** Check if a field is a calculated age (AGE keyword with DOB parent) */
export function isCalculatedAgeField(field: ProductKeyword): boolean {
    const kw = field.keyword?.toUpperCase() ?? ''
    const parent = field.parentkeyword?.toUpperCase() ?? ''
    return kw.includes('AGE') && parent.includes('DOB')
}

/**
 * Field UI type union
 *
 * Maps directly to API keywordtype values:
 * - String  → text
 * - List    → select
 * - Flag    → yesno  (defaultvalue Y = truthy, N = falsy)
 * - Bool    → yesno
 * - Date    → date
 * - Integer → integer
 * - Decimal → number
 */
export type FieldUIType =
    | 'text'
    | 'select'
    | 'yesno'
    | 'date'
    | 'integer'
    | 'number'

/**
 * Determine the UI component type for a field
 *
 * Priority:
 * 1. keywordtype: Flag, Bool → toggle
 * 2. List with Y/N options → toggle
 * 3. List / options / datasource → dropdown
 * 4. keywordtype: Date, Integer, Decimal
 * 5. Default: text (String and anything else)
 */
export function getFieldUIType(
    field: ProductKeyword,
    hasOptions: boolean,
    options?: ProductKeywordValue[]
): FieldUIType {
    const kwType = (field.keywordtype ?? '').toLowerCase()

    // Flag and Bool → toggle
    if (kwType === 'flag' || kwType === 'bool') return 'yesno'

    // List with Y/N option values → toggle instead of dropdown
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
    if (kwType === 'list') return 'select'

    // Typed fields
    if (kwType === 'date') return 'date'
    if (kwType === 'integer') return 'integer'
    if (kwType === 'decimal') return 'number'

    // String and everything else → text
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

    // 4. Flag/Bool fields default to 'N'
    const kwType = (field.keywordtype ?? '').toLowerCase()
    if (kwType === 'flag' || kwType === 'bool') return 'N'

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
