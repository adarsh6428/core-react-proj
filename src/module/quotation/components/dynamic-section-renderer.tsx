/**
 * DynamicSectionRenderer
 * Renders all fields for given section(s) dynamically from API config.
 * NO HARDCODING — all fields come from GetProductInitialData.
 *
 * Handles:
 * - Field visibility based on dependency rules
 * - Dropdown filtering based on value dependencies
 * - Formula re-evaluation when trigger fields change
 * - DOB → age auto-calculation
 * - Datasource-based dynamic dropdowns
 */
import { memo, useCallback, useMemo } from 'react'

import { useProductConfig } from '../context'
import {
    evaluateDefaultValue,
    isCalculatedAgeField,
} from '../services/field-utils'
import type { ProductKeyword } from '../services/types'

import { DynamicField } from './dynamic-field'

// ============================================
// TYPES
// ============================================

interface DynamicSectionRendererProps {
    /** Section name(s) to render */
    sections: string | string[]
    /** Current form values */
    values: Record<string, string>
    /** Change handler: (keyword, value) */
    onChange: (keyword: string, value: string) => void
    /** Grid columns: 2, 3, or 4 */
    columns?: 2 | 3 | 4
    /** Optional section title */
    title?: string
    /** Set of keywords with validation errors */
    errorFields?: Set<string>
    /** Read-only mode */
    readOnly?: boolean
    /** Include fields that have parentkeyword set */
    includeParentedFields?: boolean
    /** Exclude addon fields */
    excludeAddons?: boolean
}

// ============================================
// HELPERS
// ============================================

/** Extract @FIELD and {FIELD} references from a formula string */
function extractFormulaDependencies(
    formula: string | null | undefined
): string[] {
    if (!formula) return []
    const deps = new Set<string>()

    const atMatches = formula.match(/@([A-Z][A-Z0-9_]*)/g) || []
    atMatches.forEach((m) => deps.add(m.substring(1)))

    const braceMatches = formula.match(/\{([A-Z][A-Z0-9_]*)\}/g) || []
    braceMatches.forEach((m) => deps.add(m.slice(1, -1)))

    return Array.from(deps)
}

function calculateAge(dobString: string): number {
    if (!dobString) return 0
    try {
        const dob = new Date(dobString)
        const today = new Date()
        let age = today.getFullYear() - dob.getFullYear()
        const monthDiff = today.getMonth() - dob.getMonth()
        if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < dob.getDate())
        )
            age--
        return age
    } catch {
        return 0
    }
}

const GRID_COLS = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-2 lg:grid-cols-3',
    4: 'md:grid-cols-2 lg:grid-cols-4',
} as const

// ============================================
// COMPONENT
// ============================================

function DynamicSectionRendererComponent({
    sections,
    values,
    onChange,
    columns = 3,
    title,
    errorFields,
    readOnly = false,
    includeParentedFields = false,
    excludeAddons = false,
}: DynamicSectionRendererProps) {
    const {
        config,
        getSectionFields,
        getKeywordOptions,
        getDynamicKeywordOptions,
        usesDatasource,
        getChildFields,
        checkFieldVisibility,
        getFieldUIType,
    } = useProductConfig()

    // Combined options getter — uses datasource when field has chkfieldsource=true
    const getOptionsForField = useCallback(
        (keyword: string) => {
            if (usesDatasource(keyword)) {
                return getDynamicKeywordOptions(keyword, values)
            }
            return getKeywordOptions(keyword)
        },
        [usesDatasource, getDynamicKeywordOptions, getKeywordOptions, values]
    )

    // Get all fields for the section(s)
    const fields = useMemo(
        () => getSectionFields(sections, { excludeAddons }),
        [getSectionFields, sections, excludeAddons]
    )

    // Root-level visible fields (exclude parented fields unless asked, exclude calculatedAge)
    const rootFields = useMemo(
        () =>
            fields.filter((f) => {
                if (isCalculatedAgeField(f)) return false
                if (!includeParentedFields && f.parentkeyword) return false
                return checkFieldVisibility(f.keyword, values)
            }),
        [fields, includeParentedFields, checkFieldVisibility, values]
    )

    // Dependency map: triggerField → dependentFields[]
    // Used to recalculate formula-based defaults when trigger changes
    const dependencyMap = useMemo(() => {
        const map = new Map<string, ProductKeyword[]>()
        fields.forEach((field) => {
            const deps = extractFormulaDependencies(field.defaultvalue)
            deps.forEach((dep) => {
                if (!map.has(dep)) map.set(dep, [])
                const list = map.get(dep)
                if (list) list.push(field)
            })
        })
        return map
    }, [fields])

    // DOB → age field map
    const dobToAgeMap = useMemo(() => {
        const map = new Map<string, string>()
        fields.forEach((field) => {
            if (isCalculatedAgeField(field) && field.parentkeyword) {
                map.set(field.parentkeyword, field.keyword)
            }
        })
        return map
    }, [fields])

    // Enhanced onChange — recalculates dependent computed fields
    const stableOnChange = useCallback(
        (keyword: string, value: string) => {
            onChange(keyword, value)

            // Auto-calculate age for DOB fields
            const ageField = dobToAgeMap.get(keyword)
            if (ageField && value) {
                const age = calculateAge(value)
                if (age > 0) {
                    Promise.resolve().then(() =>
                        onChange(ageField, String(age))
                    )
                }
            }

            // Recalculate formula-dependent fields
            const dependentFields = dependencyMap.get(keyword)
            if (!dependentFields || dependentFields.length === 0) return

            const updatedValues = { ...values, [keyword]: value }

            dependentFields.forEach((field) => {
                const kwOptions = getOptionsForField(field.keyword)
                const opts = kwOptions.map((opt) => ({
                    value: opt.keywordvalue,
                    label: opt.keyworddisplay,
                    defaultSelected: opt.defaultselected,
                }))

                const newValue = evaluateDefaultValue(
                    field,
                    opts,
                    updatedValues
                )
                if (newValue !== '' && newValue !== values[field.keyword]) {
                    Promise.resolve().then(() =>
                        onChange(field.keyword, newValue)
                    )
                }
            })
        },
        [onChange, dependencyMap, dobToAgeMap, values, getOptionsForField]
    )

    // ============================================
    // RENDER
    // ============================================

    if (!config || rootFields.length === 0) return null

    const fieldElements = rootFields.flatMap((field) => {
        const kwOptions = getOptionsForField(field.keyword)
        const options = kwOptions.map((opt) => ({
            value: opt.keywordvalue,
            label: opt.keyworddisplay,
            defaultSelected: opt.defaultselected,
        }))

        // Get value — prefer formData, fallback to computed default
        let fieldValue = values[field.keyword]
        if (fieldValue === undefined || fieldValue === null) {
            fieldValue = evaluateDefaultValue(field, options, values)
        }

        const fieldUIType = getFieldUIType(field)
        const elements: React.ReactNode[] = []

        // Parent field
        elements.push(
            <DynamicField
                key={field.keyword}
                field={field}
                value={fieldValue}
                onChange={(val) => stableOnChange(field.keyword, val)}
                options={kwOptions}
                fieldUIType={fieldUIType}
                error={errorFields?.has(field.keyword) ? 'Required' : undefined}
                readOnly={readOnly}
            />
        )

        // Visible child fields as grid siblings (with left border indicator)
        const childFields = getChildFields(field.keyword)
        const visibleChildren = childFields.filter(
            (cf) =>
                checkFieldVisibility(cf.keyword, values) &&
                !isCalculatedAgeField(cf)
        )

        visibleChildren.forEach((childField) => {
            const childKwOptions = getOptionsForField(childField.keyword)
            const childOptions = childKwOptions.map((opt) => ({
                value: opt.keywordvalue,
                label: opt.keyworddisplay,
                defaultSelected: opt.defaultselected,
            }))

            let childValue = values[childField.keyword]
            if (childValue === undefined || childValue === null) {
                childValue = evaluateDefaultValue(
                    childField,
                    childOptions,
                    values
                )
            }

            const childUIType = getFieldUIType(childField)

            elements.push(
                <div
                    key={childField.keyword}
                    className="border-l-2 border-primary/30 pl-3"
                >
                    <DynamicField
                        field={childField}
                        value={childValue}
                        onChange={(val) =>
                            stableOnChange(childField.keyword, val)
                        }
                        options={childKwOptions}
                        fieldUIType={childUIType}
                        error={
                            errorFields?.has(childField.keyword)
                                ? 'Required'
                                : undefined
                        }
                        readOnly={readOnly}
                    />
                </div>
            )
        })

        return elements
    })

    return (
        <div className="space-y-4">
            {title && (
                <h4 className="font-medium text-foreground border-b border-border pb-2">
                    {title}
                </h4>
            )}
            <div className={`grid grid-cols-1 ${GRID_COLS[columns]} gap-4`}>
                {fieldElements}
            </div>
        </div>
    )
}

export const DynamicSectionRenderer = memo(
    DynamicSectionRendererComponent,
    (prev, next) => {
        return (
            prev.sections === next.sections &&
            prev.values === next.values &&
            prev.columns === next.columns &&
            prev.readOnly === next.readOnly &&
            prev.errorFields === next.errorFields &&
            prev.onChange === next.onChange &&
            prev.includeParentedFields === next.includeParentedFields &&
            prev.excludeAddons === next.excludeAddons
        )
    }
)
