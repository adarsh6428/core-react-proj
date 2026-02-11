/**
 * Product Configuration Dependencies
 * Field visibility and dropdown value filtering based on dependency rules
 *
 * Logic consistent with backend ValidationFlowService.cs:851-868
 *
 * Rules (per changedkeyword group, ALL groups must pass):
 * - SHOW deps exist: At least one SHOW condition must match, otherwise hidden
 * - HIDE deps exist: If any HIDE condition matches, hidden
 * - Default: visible (if no matching rules)
 */
import type {
    ProductConfig,
    ProductKeywordValue,
    ValueDependency,
} from './types'

/**
 * Safely evaluate a JavaScript expression with form data context
 * Used for complex dependency conditions with operatortype AND/OR
 */
export function evaluateExpression(
    expression: string,
    formData: Record<string, string | number | boolean>
): boolean {
    if (!expression || expression.trim() === '') return true

    try {
        const context: Record<string, unknown> = { ...formData }

        // Inject common helper functions
        context['isEmpty'] = (val: unknown) =>
            val === null || val === undefined || val === ''
        context['isNotEmpty'] = (val: unknown) =>
            val !== null && val !== undefined && val !== ''
        context['toNumber'] = (val: unknown) => parseFloat(String(val)) || 0
        context['includes'] = (arr: string, val: string) =>
            arr?.split(',').includes(val)

        const keys = Object.keys(context)
        const values = keys.map((k) => context[k])

        const fn = new Function(...keys, `return ${expression}`)
        return Boolean(fn(...values))
    } catch {
        return false
    }
}

/**
 * Check if a dependency condition is satisfied
 * Handles comma-separated values, operator types, and expressions
 */
function checkDependencyCondition(
    changedkeywordvalue: string,
    operatortype: string | undefined,
    expression: string | undefined,
    currentValue: string,
    formData: Record<string, string>
): boolean {
    // Split comma-separated values and check if current value matches any
    const allowedValues = (changedkeywordvalue ?? '')
        .split(',')
        .map((v) => v.trim())
        .filter((v) => v !== '')

    const valueMatches =
        allowedValues.length === 0 ||
        allowedValues.some(
            (v) => v.toLowerCase() === (currentValue ?? '').toLowerCase()
        )

    const opType = operatortype?.toUpperCase().trim() ?? ''

    // No operator, SET, or no expression — just check value match
    if (
        !opType ||
        opType === 'SET' ||
        !expression ||
        (expression ?? '').trim() === ''
    ) {
        return valueMatches
    }

    const expressionResult = evaluateExpression(expression, formData)

    if (opType === 'AND') return valueMatches && expressionResult
    if (opType === 'OR') return valueMatches || expressionResult

    return valueMatches
}

/**
 * Check if a field should be visible based on field dependencies
 *
 * Groups dependencies by changedkeyword — ALL groups must pass (AND between groups).
 * Within each group: SHOW = at least one must match, HIDE = any match hides.
 */
export function checkFieldVisibility(
    config: ProductConfig,
    keyword: string,
    formData: Record<string, string>
): boolean {
    const deps = config.fieldDependencies.filter(
        (d) => d.actionedkeyword === keyword
    )

    // No dependencies = always visible
    if (deps.length === 0) return true

    // Group by changedkeyword
    const groupedByKeyword = deps.reduce(
        (acc, dep) => {
            const key = dep.changedkeyword
            if (!acc[key]) acc[key] = []
            acc[key].push(dep)
            return acc
        },
        {} as Record<string, typeof deps>
    )

    for (const [changedKeyword, keywordDeps] of Object.entries(
        groupedByKeyword
    )) {
        const currentValue = formData[changedKeyword] || ''

        // Empty controlling field → hide dependent field
        if (!currentValue) return false

        const showDeps = keywordDeps.filter(
            (d) => d.actiontotake?.toUpperCase() === 'SHOW'
        )
        const hideDeps = keywordDeps.filter(
            (d) => d.actiontotake?.toUpperCase() === 'HIDE'
        )

        // SHOW: at least one must match for field to be visible
        if (showDeps.length > 0) {
            const anyShowMatches = showDeps.some((dep) =>
                checkDependencyCondition(
                    dep.changedkeywordvalue,
                    dep.operatortype,
                    dep.expression,
                    currentValue,
                    formData
                )
            )
            if (!anyShowMatches) return false
        }

        // HIDE: if any matches, field is hidden
        if (hideDeps.length > 0) {
            const anyHideMatches = hideDeps.some((dep) =>
                checkDependencyCondition(
                    dep.changedkeywordvalue,
                    dep.operatortype,
                    dep.expression,
                    currentValue,
                    formData
                )
            )
            if (anyHideMatches) return false
        }
    }

    return true
}

/**
 * Filter dropdown values based on value dependencies
 * Same SHOW/HIDE logic, applied per dropdown option
 */
export function filterKeywordValues(
    config: ProductConfig,
    keyword: string,
    formData: Record<string, string>
): ProductKeywordValue[] {
    const allValues = config.keywordValues[keyword] || []
    const deps = config.valueDependencies.filter(
        (d) => d.actionedkeyword === keyword
    )

    if (deps.length === 0) return allValues

    return allValues.filter((option) => {
        const optionDeps = deps.filter(
            (d) => d.actionedkeywordvalue === option.keywordvalue
        )
        if (optionDeps.length === 0) return true

        const groupedByKeyword = optionDeps.reduce(
            (acc, dep) => {
                const key = dep.changedkeyword
                if (!acc[key]) acc[key] = []
                acc[key].push(dep as ValueDependency)
                return acc
            },
            {} as Record<string, ValueDependency[]>
        )

        for (const [changedKeyword, keywordDeps] of Object.entries(
            groupedByKeyword
        )) {
            const currentValue = formData[changedKeyword] || ''

            const showDeps = keywordDeps.filter(
                (d) => d.actiontotake?.toUpperCase() === 'SHOW'
            )
            const hideDeps = keywordDeps.filter(
                (d) => d.actiontotake?.toUpperCase() === 'HIDE'
            )

            if (showDeps.length > 0) {
                const anyShowMatches = showDeps.some((dep) =>
                    checkDependencyCondition(
                        dep.changedkeywordvalue,
                        dep.operatortype,
                        dep.expression,
                        currentValue,
                        formData
                    )
                )
                if (!anyShowMatches) return false
            }

            if (hideDeps.length > 0) {
                const anyHideMatches = hideDeps.some((dep) =>
                    checkDependencyCondition(
                        dep.changedkeywordvalue,
                        dep.operatortype,
                        dep.expression,
                        currentValue,
                        formData
                    )
                )
                if (anyHideMatches) return false
            }
        }

        return true
    })
}

/**
 * Convenience wrapper for filtered keyword options
 */
export function getFilteredKeywordOptions(
    config: ProductConfig,
    keyword: string,
    formData: Record<string, string>
): ProductKeywordValue[] {
    return filterKeywordValues(config, keyword, formData)
}

/**
 * Get dependencies for a specific keyword (what controls its visibility)
 */
export function getFieldDependencies(config: ProductConfig, keyword: string) {
    return config.fieldDependencies.filter((d) => d.actionedkeyword === keyword)
}

/**
 * Get fields that depend on a specific keyword (what this field controls)
 */
export function getDependentFields(config: ProductConfig, keyword: string) {
    return config.fieldDependencies.filter((d) => d.changedkeyword === keyword)
}

/**
 * Get visible dependent fields for a specific keyword value
 */
export function getVisibleDependentFields(
    config: ProductConfig,
    parentKeyword: string,
    parentValue: string
): string[] {
    const deps = config.fieldDependencies.filter(
        (d) =>
            d.changedkeyword === parentKeyword &&
            d.changedkeywordvalue === parentValue &&
            d.actiontotake?.toUpperCase() === 'SHOW'
    )
    return deps.map((d) => d.actionedkeyword)
}
