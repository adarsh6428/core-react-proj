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
 *
 * Performance: onChange handlers use refs so DynamicField memos stay stable.
 * Only the field whose value actually changed re-renders.
 */
import { memo, useCallback, useMemo } from 'react'

import { useProductConfig } from '../context'
import {
    evaluateDefaultValue,
    flattenRepeaterRecords,
    getRepeaterRecords,
    isCalculatedAgeField,
    repeaterCountKey,
} from '../services/field-utils'
import type { ProductKeyword } from '../services/types'

import { DynamicField } from './dynamic-field'
import { DynamicRepeater } from './dynamic-repeater'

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
    /** Batch update handler for repeater operations. When provided, repeaters are editable. */
    onBatchChange?: (updates: Record<string, string>) => void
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

/** Stable no-op fallback — never actually called since all fields are in the handler map */
const FIELD_NOOP: (val: string) => void = () => {}

// ============================================
// COMPONENT
// ============================================

function DynamicSectionRendererComponent({
    sections,
    values,
    onChange,
    onBatchChange,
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
        getRepeaterChildFields,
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

    // Stable onChange — only handles DOB → age side-effect.
    // Formula re-evaluation is handled by BaseQuoteWizard.updateFormData
    // (which uses form.getValues() internally, no stale closure issues).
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
        },
        [onChange, dobToAgeMap]
    )

    // ---- Per-field stable onChange handlers ----
    // Pre-computed for all section fields (including parented children).
    // Map is populated eagerly and never mutated after creation.
    const fieldHandlers = useMemo(() => {
        const map = new Map<string, (val: string) => void>()
        for (const f of fields) {
            const kw = f.keyword
            map.set(kw, (val: string) => stableOnChange(kw, val))
        }
        return map
    }, [fields, stableOnChange])

    // ---- Repeater detection ----
    const repeaterFields = useMemo(
        () =>
            getSectionFields(sections, {
                excludeRepeaters: false,
                excludeOutputs: true,
            }).filter((f) => f.keywordtype === 'Repeater'),
        [getSectionFields, sections]
    )

    const repeaterChildMap = useMemo(() => {
        const map = new Map<string, ProductKeyword[]>()
        for (const rf of repeaterFields) {
            map.set(rf.keyword, getRepeaterChildFields(rf.keyword))
        }
        return map
    }, [repeaterFields, getRepeaterChildFields])

    const handleRepeaterRecordsChange = useCallback(
        (
            repeaterKeyword: string,
            childFields: ProductKeyword[],
            newRecords: Record<string, string>[]
        ) => {
            if (!onBatchChange) return
            const prevCount = parseInt(
                values[repeaterCountKey(repeaterKeyword)] || '0',
                10
            )
            const updates = flattenRepeaterRecords(
                repeaterKeyword,
                childFields,
                newRecords,
                prevCount
            )
            onBatchChange(updates)
        },
        [onBatchChange, values]
    )

    // ============================================
    // RENDER
    // ============================================

    const hasRepeaters = repeaterFields.length > 0
    if (!config || (rootFields.length === 0 && !hasRepeaters)) return null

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
                onChange={fieldHandlers.get(field.keyword) ?? FIELD_NOOP}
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
                        onChange={
                            fieldHandlers.get(childField.keyword) ?? FIELD_NOOP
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
            {rootFields.length > 0 && (
                <div className={`grid grid-cols-1 ${GRID_COLS[columns]} gap-4`}>
                    {fieldElements}
                </div>
            )}

            {/* Repeater sections */}
            {repeaterFields.map((rf) => {
                const childFields = repeaterChildMap.get(rf.keyword) ?? []
                if (childFields.length === 0) return null

                const records = getRepeaterRecords(
                    rf.keyword,
                    childFields,
                    values
                )

                return (
                    <DynamicRepeater
                        key={rf.keyword}
                        repeaterField={rf}
                        childFields={childFields}
                        records={records}
                        onRecordsChange={(newRecords) =>
                            handleRepeaterRecordsChange(
                                rf.keyword,
                                childFields,
                                newRecords
                            )
                        }
                        getOptions={getOptionsForField}
                        readOnly={readOnly || !onBatchChange}
                        errorFields={errorFields}
                    />
                )
            })}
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
            prev.onBatchChange === next.onBatchChange &&
            prev.includeParentedFields === next.includeParentedFields &&
            prev.excludeAddons === next.excludeAddons
        )
    }
)
