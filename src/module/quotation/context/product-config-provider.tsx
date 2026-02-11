/**
 * Product Configuration Context
 * Provides dynamic product configuration from API throughout the Quote wizard
 *
 * All helper functions are memoized on `config` to avoid recreation on every render.
 */
import { useState, useCallback, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'

import { fetchProductConfig } from '../services/api'
import {
    getDynamicKeywordOptions,
    getDatasourceDependencies,
    usesDatasource,
} from '../services/datasource-helpers'
import {
    checkFieldVisibility,
    filterKeywordValues,
    getVisibleDependentFields,
} from '../services/dependencies'
import type { FieldUIType } from '../services/field-utils'
import {
    getAllSections,
    getSectionFields,
    getRootFields,
    getChildFields,
    getFieldUIType,
    evaluateFormula,
    evaluateDefaultValue,
    isCalculatedAgeField,
} from '../services/field-utils'
import {
    getKeywordsBySection,
    getAddonFlags,
    getAddonRelatedFields,
    getRepeaters,
    getRepeaterChildFields,
    getKeywordOptions,
    getCoverageFields,
    getProposerFields,
    getPolicyFields,
    getHistoryFields,
    getPageFields,
} from '../services/helpers'
import type {
    ProductConfig,
    ProductInfo,
    ProductKeyword,
    ProductKeywordValue,
    CoverageSectionConfig,
} from '../services/types'

// ============================================
// CONTEXT TYPE
// ============================================

export interface ProductConfigContextType {
    config: ProductConfig | null
    productInfo: ProductInfo | null
    loading: boolean
    error: string | null
    loadConfig: (
        productId: number,
        lob: string,
        sublob: string,
        companycode: string,
        productName?: string
    ) => Promise<void>

    // Coverage
    getCoverageSections: () => CoverageSectionConfig[]
    getMandatoryCoverage: () => CoverageSectionConfig | undefined

    // Keyword helpers
    getKeywordByCode: (keyword: string) => ProductKeyword | undefined
    getKeywordsBySection: (
        section: string,
        parentKeyword?: string
    ) => ProductKeyword[]
    getKeywordOptions: (keyword: string) => ProductKeywordValue[]
    getFilteredKeywordOptions: (
        keyword: string,
        formData: Record<string, string>
    ) => ProductKeywordValue[]

    // Field helpers
    getAddonFlags: (parentKeyword: string) => ProductKeyword[]
    getAddonRelatedFields: (addonKeyword: string) => ProductKeyword[]
    getRepeaters: (coverageCode: string) => ProductKeyword[]
    getRepeaterChildFields: (repeaterKeyword: string) => ProductKeyword[]
    getCoverageFields: (coverageCode: string) => ProductKeyword[]
    getProposerFields: () => ProductKeyword[]
    getPolicyFields: () => ProductKeyword[]
    getHistoryFields: () => ProductKeyword[]
    getPageFields: (pageSections: string[]) => ProductKeyword[]

    // Section helpers
    getAllSections: () => string[]
    getSectionFields: (
        sectionNames: string | string[],
        options?: {
            excludeRepeaters?: boolean
            excludeOutputs?: boolean
            excludeParentedFields?: boolean
            excludeAddons?: boolean
        }
    ) => ProductKeyword[]
    getRootFields: (sectionNames: string | string[]) => ProductKeyword[]
    getChildFields: (parentKeyword: string) => ProductKeyword[]

    // Dependency helpers
    checkFieldVisibility: (
        keyword: string,
        formData: Record<string, string>
    ) => boolean
    getVisibleDependentFields: (
        parentKeyword: string,
        parentValue: string
    ) => string[]
    getFieldUIType: (field: ProductKeyword) => FieldUIType

    // Formula / default helpers
    evaluateFormula: (
        formula: string,
        formData: Record<string, string | number>
    ) => string | number
    getDefaultValues: (
        sectionNames?: string | string[],
        formData?: Record<string, string>
    ) => Record<string, string>
    getFieldDefaultValue: (
        keyword: string,
        formData?: Record<string, string>
    ) => string

    // Datasource helpers
    getDynamicKeywordOptions: (
        keyword: string,
        formData: Record<string, string>,
        searchQuery?: string
    ) => ProductKeywordValue[]
    getDatasourceDependencies: (keyword: string) => string[]
    usesDatasource: (keyword: string) => boolean
}

import { ProductConfigContext } from './product-config-context'

// ============================================
// PROVIDER
// ============================================

export function ProductConfigProvider({ children }: { children: ReactNode }) {
    const [config, setConfig] = useState<ProductConfig | null>(null)
    const [productInfo, setProductInfo] = useState<ProductInfo | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Deduplicate concurrent requests
    const loadingKeyRef = useRef<string | null>(null)

    const loadConfig = useCallback(
        async (
            productId: number,
            lob: string,
            sublob: string,
            companycode: string,
            productName?: string
        ) => {
            const configKey = `${productId}-${lob}-${sublob}`

            // Already loaded
            if (
                productInfo?.productId === productId &&
                productInfo?.lob === lob &&
                productInfo?.sublob === sublob &&
                config
            ) {
                return
            }

            // Already in progress
            if (loadingKeyRef.current === configKey) return

            loadingKeyRef.current = configKey
            setLoading(true)
            setError(null)

            try {
                const productConfig = await fetchProductConfig(
                    productId,
                    lob,
                    sublob,
                    companycode
                )
                setConfig(productConfig)
                setProductInfo({
                    productId,
                    lob,
                    sublob,
                    productName: productConfig.productName || productName || '',
                })
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to load product configuration'
                )
            } finally {
                setLoading(false)
                loadingKeyRef.current = null
            }
        },
        [config, productInfo]
    )

    // Memoize all helpers — only recreated when config changes
    const helpers = useMemo(() => {
        if (!config) {
            return createEmptyHelpers()
        }
        return createHelpers(config)
    }, [config])

    const contextValue = useMemo(
        () => ({
            config,
            productInfo,
            loading,
            error,
            loadConfig,
            ...helpers,
        }),
        [config, productInfo, loading, error, loadConfig, helpers]
    )

    return (
        <ProductConfigContext.Provider value={contextValue}>
            {children}
        </ProductConfigContext.Provider>
    )
}

// ============================================
// HELPER FACTORIES
// ============================================

function createEmptyHelpers(): Omit<
    ProductConfigContextType,
    'config' | 'productInfo' | 'loading' | 'error' | 'loadConfig'
> {
    return {
        getCoverageSections: () => [],
        getMandatoryCoverage: () => undefined,
        getKeywordByCode: () => undefined,
        getKeywordsBySection: () => [],
        getKeywordOptions: () => [],
        getFilteredKeywordOptions: () => [],
        getAddonFlags: () => [],
        getAddonRelatedFields: () => [],
        getRepeaters: () => [],
        getRepeaterChildFields: () => [],
        getCoverageFields: () => [],
        getProposerFields: () => [],
        getPolicyFields: () => [],
        getHistoryFields: () => [],
        getPageFields: () => [],
        getAllSections: () => [],
        getSectionFields: () => [],
        getRootFields: () => [],
        getChildFields: () => [],
        checkFieldVisibility: () => true,
        getVisibleDependentFields: () => [],
        getFieldUIType: () => 'text' as const,
        evaluateFormula: (formula: string) => formula,
        getDefaultValues: () => ({}),
        getFieldDefaultValue: () => '',
        getDynamicKeywordOptions: () => [],
        getDatasourceDependencies: () => [],
        usesDatasource: () => false,
    }
}

function createHelpers(
    config: ProductConfig
): Omit<
    ProductConfigContextType,
    'config' | 'productInfo' | 'loading' | 'error' | 'loadConfig'
> {
    return {
        getCoverageSections: () =>
            Object.values(config.coverageSections).sort(
                (a, b) => a.order - b.order
            ),

        getMandatoryCoverage: () => {
            const sections = Object.values(config.coverageSections).sort(
                (a, b) => a.order - b.order
            )
            return sections.find((s) => s.isMandatory) || sections[0]
        },

        getKeywordByCode: (keyword: string) =>
            config.keywords.find((k) => k.keyword === keyword),

        getKeywordsBySection: (section: string, parentKeyword?: string) =>
            getKeywordsBySection(config, section, parentKeyword),

        getKeywordOptions: (keyword: string) =>
            getKeywordOptions(config, keyword),

        getFilteredKeywordOptions: (
            keyword: string,
            formData: Record<string, string>
        ) => filterKeywordValues(config, keyword, formData),

        getAddonFlags: (parentKeyword: string) =>
            getAddonFlags(config, parentKeyword),

        getAddonRelatedFields: (addonKeyword: string) =>
            getAddonRelatedFields(config, addonKeyword),

        getRepeaters: (coverageCode: string) =>
            getRepeaters(config, coverageCode),

        getRepeaterChildFields: (repeaterKeyword: string) =>
            getRepeaterChildFields(config, repeaterKeyword),

        getCoverageFields: (coverageCode: string) =>
            getCoverageFields(config, coverageCode),

        getProposerFields: () => getProposerFields(config),
        getPolicyFields: () => getPolicyFields(config),
        getHistoryFields: () => getHistoryFields(config),
        getPageFields: (pageSections: string[]) =>
            getPageFields(config, pageSections),

        getAllSections: () => getAllSections(config),

        getSectionFields: (sectionNames, options) =>
            getSectionFields(config, sectionNames, options),

        getRootFields: (sectionNames) => getRootFields(config, sectionNames),
        getChildFields: (parentKeyword) =>
            getChildFields(config, parentKeyword),

        checkFieldVisibility: (
            keyword: string,
            formData: Record<string, string>
        ) => checkFieldVisibility(config, keyword, formData),

        getVisibleDependentFields: (
            parentKeyword: string,
            parentValue: string
        ) => getVisibleDependentFields(config, parentKeyword, parentValue),

        getFieldUIType: (field: ProductKeyword) => {
            const options = getKeywordOptions(config, field.keyword)
            return getFieldUIType(field, options.length > 0, options)
        },

        evaluateFormula: (
            formula: string,
            formData: Record<string, string | number>
        ) => evaluateFormula(formula, formData),

        getDefaultValues: (
            sectionNames?: string | string[],
            formData?: Record<string, string>
        ) => {
            const defaults: Record<string, string> = {}

            const fields = (
                sectionNames
                    ? getSectionFields(config, sectionNames)
                    : config.keywords
            )
                .slice()
                .sort((a, b) => (a.keysequence || 0) - (b.keysequence || 0))

            // Build DOB → age field map
            const dobToAgeMap = new Map<string, string>()
            fields.forEach((field) => {
                if (isCalculatedAgeField(field) && field.parentkeyword) {
                    dobToAgeMap.set(field.parentkeyword, field.keyword)
                }
            })

            // Accumulator pattern: earlier defaults feed into later formula evaluations
            const workingValues = { ...(formData || {}) }

            fields.forEach((field) => {
                const options = getKeywordOptions(config, field.keyword).map(
                    (opt) => ({
                        value: opt.keywordvalue,
                        label: opt.keyworddisplay,
                        defaultSelected: opt.defaultselected,
                    })
                )

                const value = evaluateDefaultValue(
                    field,
                    options,
                    workingValues
                )
                if (value !== '') {
                    defaults[field.keyword] = value
                    workingValues[field.keyword] = value
                }
            })

            // Auto-calculate age for DOB fields
            dobToAgeMap.forEach((ageField, dobField) => {
                const dobValue = workingValues[dobField]
                if (dobValue && !workingValues[ageField]) {
                    const age = calculateAge(dobValue)
                    if (age > 0) {
                        defaults[ageField] = String(age)
                        workingValues[ageField] = String(age)
                    }
                }
            })

            return defaults
        },

        getFieldDefaultValue: (
            keyword: string,
            formData?: Record<string, string>
        ) => {
            const field = config.keywords.find((k) => k.keyword === keyword)
            if (!field) return ''

            const options = getKeywordOptions(config, keyword).map((opt) => ({
                value: opt.keywordvalue,
                label: opt.keyworddisplay,
                defaultSelected: opt.defaultselected,
            }))

            return evaluateDefaultValue(field, options, formData)
        },

        getDynamicKeywordOptions: (
            keyword: string,
            formData: Record<string, string>,
            searchQuery?: string
        ) => getDynamicKeywordOptions(config, keyword, formData, searchQuery),

        getDatasourceDependencies: (keyword: string) => {
            const field = config.keywords.find((k) => k.keyword === keyword)
            if (!field) return []
            return getDatasourceDependencies(field)
        },

        usesDatasource: (keyword: string) => {
            const field = config.keywords.find((k) => k.keyword === keyword)
            if (!field) return false
            return usesDatasource(field)
        },
    }
}

// ============================================
// UTILITY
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
        ) {
            age--
        }
        return age
    } catch {
        return 0
    }
}
