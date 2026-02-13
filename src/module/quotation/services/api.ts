/**
 * Product Configuration API
 * Fetches dynamic product configuration from GetProductInitialData API
 * and maps the raw response into our internal ProductConfig structure.
 */
import { api } from '@/services/http-client'

import { buildDatasourceIndex } from './datasource-helpers'
import type {
    APIResponse,
    CoverageSectionConfig,
    FieldDependency,
    IndexedDatasourceMap,
    ProductConfig,
    ProductConfigAPIResponse,
    ProductKeyword,
    ProductKeywordValue,
    ValueDependency,
} from './types'

/**
 * Fetch product configuration from API
 */
export async function fetchProductConfig(
    productId: number,
    lob: string,
    sublob: string,
    companycode: string
): Promise<ProductConfig> {
    // Match exact API contract — productid as string per backend expectation
    const requestBody = {
        productid: String(productId),
        riderid: '0',
        prodtype: 'PRODUCT',
        lob,
        sublob,
        transactioncode: 'ISSU',
        calcstep: 'NBQUOTE',
        companycode,
        fkkeywordgroupid: '',
    }

    const response = await api.post<APIResponse<ProductConfigAPIResponse>>(
        '/productconfig/api/GetProductInitialData',
        requestBody
    )

    const apiData = response.data
    if (apiData.statusCode !== 200 || !apiData.response) {
        throw new Error(
            apiData.statusMsg || 'Failed to fetch product configuration'
        )
    }

    return mapAPIResponse(apiData.response)
}

/**
 * Map raw API response to our internal ProductConfig structure
 *
 * Transforms:
 * - Groups keyword values by keyword, sorted by displaysequence
 * - Extracts COVERSECTION keywords → parsed metadata → coverageSections
 * - Separates field dependencies from value dependencies
 * - Pre-indexes datasource for O(1) lookups
 */
function mapAPIResponse(apiResponse: ProductConfigAPIResponse): ProductConfig {
    const productId = apiResponse.productid
    const productName = apiResponse.productname
    const keywords = apiResponse.productkeyword || []

    // Group keyword values by keyword
    const keywordValues: Record<string, ProductKeywordValue[]> = {}
    for (const kv of apiResponse.productkeywordvalue || []) {
        if (!keywordValues[kv.keyword]) {
            keywordValues[kv.keyword] = []
        }
        keywordValues[kv.keyword].push(kv)
    }

    // Sort each group by displaysequence (null values at end), fallback to keyvalsequence
    for (const key of Object.keys(keywordValues)) {
        keywordValues[key].sort((a, b) => {
            const aSeq = a.displaysequence
            const bSeq = b.displaysequence

            if (aSeq != null && bSeq != null) return aSeq - bSeq
            if (aSeq != null && bSeq == null) return -1
            if (aSeq == null && bSeq != null) return 1
            return a.keyvalsequence - b.keyvalsequence
        })
    }

    // Separate dependency types
    const fieldDependencies = apiResponse.productkeyworddependency || []
    const valueDependencies = apiResponse.productkeyworddependencyvalue || []

    // Build coverage sections from COVERSECTION flag keywords whose metadata
    // defines a coverage section (has sectionname or sectionorder).
    // Exclude Repeaters and other non-flag types — they carry metadata for
    // different purposes (e.g. LIMITLIST config) and are not coverage toggles.
    const coverageSections: Record<string, CoverageSectionConfig> = {}
    keywords
        .filter((k) => {
            if (k.keywordsection !== 'COVERSECTION' || !k.metadata) return false
            if (k.keywordtype === 'Repeater') return false
            try {
                const m =
                    typeof k.metadata === 'string'
                        ? JSON.parse(k.metadata)
                        : k.metadata
                return m.sectionname != null || m.sectionorder != null
            } catch {
                return false
            }
        })
        .forEach((kw) => {
            try {
                const meta =
                    typeof kw.metadata === 'string'
                        ? JSON.parse(kw.metadata)
                        : kw.metadata
                coverageSections[kw.keyword] = {
                    keyword: kw.keyword,
                    code: kw.coveragecode || kw.keyword.replace('_FLAG', ''),
                    name: meta.sectionname || kw.keywordcaption,
                    shortName: meta.shortname || kw.keywordcaption,
                    icon: meta.icon || 'shield',
                    color: meta.sectioncolor || '#6b7280',
                    order: meta.sectionorder || 999,
                    bothLocations:
                        meta.bothlocations === true ||
                        meta.bothlocations === 'true',
                    isMandatory:
                        meta.ismandatory === true ||
                        meta.ismandatory === 'true',
                    defaultSelected:
                        meta.defaultselected === true ||
                        meta.defaultselected === 'true',
                }
            } catch {
                // Invalid metadata — skip silently
            }
        })

    // Sort coverage sections by order
    const sortedSections: Record<string, CoverageSectionConfig> = {}
    Object.keys(coverageSections)
        .sort((a, b) => coverageSections[a].order - coverageSections[b].order)
        .forEach((k) => {
            sortedSections[k] = coverageSections[k]
        })

    // Extract additional maps
    const coverageMap = apiResponse.productcoveragemap || []
    const coverageRiskMap = apiResponse.productcoverageriskmap || []
    const riskItemMap = apiResponse.productriskitemmap || []
    const riders = apiResponse.riders || []
    const funds = apiResponse.funds || []
    const datasource = apiResponse.productkeyworddatasource || {}

    // Pre-index datasource for O(1) lookups
    let indexedDatasource: IndexedDatasourceMap | undefined
    if (Object.keys(datasource).length > 0) {
        indexedDatasource = buildDatasourceIndex(datasource)
    }

    // Build keyword/dependency indexes for O(1) lookups
    const indexes = buildKeywordIndexes(
        keywords,
        fieldDependencies,
        valueDependencies
    )

    return {
        productId,
        productName,
        keywords,
        keywordValues,
        fieldDependencies,
        valueDependencies,
        coverageSections: sortedSections,
        coverageMap,
        coverageRiskMap,
        riskItemMap,
        riders,
        funds,
        datasource,
        indexedDatasource,
        ...indexes,
    }
}

/**
 * Build lookup indexes for keywords and dependencies.
 * Called once when config loads — all Maps are immutable after creation.
 */
function buildKeywordIndexes(
    keywords: ProductKeyword[],
    fieldDependencies: FieldDependency[],
    valueDependencies: ValueDependency[]
) {
    // Deduplicate keywords by name — API returns the same keyword multiple
    // times (once per coverage). Keep first occurrence to preserve keysequence
    // order, then build all indexes from the deduplicated set.
    const keywordMap = new Map<string, ProductKeyword>()
    for (const kw of keywords) {
        if (!keywordMap.has(kw.keyword)) {
            keywordMap.set(kw.keyword, kw)
        }
    }

    const keywordsBySection = new Map<string, ProductKeyword[]>()
    const keywordsByParent = new Map<string, ProductKeyword[]>()
    const keywordsByCoverage = new Map<string, ProductKeyword[]>()

    for (const kw of keywordMap.values()) {
        if (kw.keywordsection) {
            let arr = keywordsBySection.get(kw.keywordsection)
            if (!arr) {
                arr = []
                keywordsBySection.set(kw.keywordsection, arr)
            }
            arr.push(kw)
        }

        if (kw.parentkeyword) {
            let arr = keywordsByParent.get(kw.parentkeyword)
            if (!arr) {
                arr = []
                keywordsByParent.set(kw.parentkeyword, arr)
            }
            arr.push(kw)
        }

        if (kw.coveragecode) {
            let arr = keywordsByCoverage.get(kw.coveragecode)
            if (!arr) {
                arr = []
                keywordsByCoverage.set(kw.coveragecode, arr)
            }
            arr.push(kw)
        }
    }

    // Pre-sort all grouped arrays by keysequence
    const sortBySeq = (a: ProductKeyword, b: ProductKeyword) =>
        a.keysequence - b.keysequence
    for (const arr of keywordsBySection.values()) arr.sort(sortBySeq)
    for (const arr of keywordsByParent.values()) arr.sort(sortBySeq)
    for (const arr of keywordsByCoverage.values()) arr.sort(sortBySeq)

    // Field dependencies: index by actionedkeyword and changedkeyword
    const fieldDepsByActioned = new Map<string, FieldDependency[]>()
    const fieldDepsByChanged = new Map<string, FieldDependency[]>()

    for (const dep of fieldDependencies) {
        let arr = fieldDepsByActioned.get(dep.actionedkeyword)
        if (!arr) {
            arr = []
            fieldDepsByActioned.set(dep.actionedkeyword, arr)
        }
        arr.push(dep)

        let arr2 = fieldDepsByChanged.get(dep.changedkeyword)
        if (!arr2) {
            arr2 = []
            fieldDepsByChanged.set(dep.changedkeyword, arr2)
        }
        arr2.push(dep)
    }

    // Value dependencies: index by actionedkeyword
    const valueDepsByActioned = new Map<string, ValueDependency[]>()
    for (const dep of valueDependencies) {
        let arr = valueDepsByActioned.get(dep.actionedkeyword)
        if (!arr) {
            arr = []
            valueDepsByActioned.set(dep.actionedkeyword, arr)
        }
        arr.push(dep)
    }

    return {
        keywordMap,
        keywordsBySection,
        keywordsByParent,
        keywordsByCoverage,
        fieldDepsByActioned,
        fieldDepsByChanged,
        valueDepsByActioned,
    }
}
