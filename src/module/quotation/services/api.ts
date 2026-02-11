/**
 * Product Configuration API
 * Fetches dynamic product configuration from GetProductInitialData API
 * and maps the raw response into our internal ProductConfig structure.
 */
import { api } from '@/services/http-client'

import { buildDatasourceIndex } from './datasource-helpers'
import type {
    ProductConfig,
    ProductConfigAPIResponse,
    APIResponse,
    ProductKeywordValue,
    CoverageSectionConfig,
    IndexedDatasourceMap,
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

    // Build coverage sections from COVERSECTION keywords with metadata
    const coverageSections: Record<string, CoverageSectionConfig> = {}
    keywords
        .filter((k) => k.keywordsection === 'COVERSECTION' && k.metadata)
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
    }
}
