/**
 * Datasource Helper Functions
 * Handles dynamic dropdown binding from productkeyworddatasource
 *
 * ARCHITECTURE:
 * - Keywords with chkfieldsource=true use fieldvaluedata for dropdown options
 * - MAPPING: Options from datasource filtered by lookup
 * - FILTERMAPPING: Existing keywordvalues filtered by datasource lookup
 * - Lookup syntax: "col_pr_pt=@PR_PT" where @KEYWORD references form value
 *
 * PERFORMANCE:
 * - Pre-indexed datasource for O(1) lookups instead of O(n) filtering
 * - LRU cache for computed options to avoid recomputation
 * - Compound lookup uses index intersection
 */
import type {
    ProductConfig,
    ProductKeyword,
    ProductKeywordValue,
    FieldValueData,
    DatasourceRow,
    DatasourceMap,
    IndexedDatasource,
    IndexedDatasourceMap,
} from './types'

// ============================================
// CONSTANTS
// ============================================

const CACHE_MAX_SIZE = 500
const CACHE_TTL_MS = 60_000 // 1 minute
const MAX_DROPDOWN_OPTIONS = 200

// ============================================
// LRU CACHE
// ============================================

const optionsCache = new Map<
    string,
    { options: ProductKeywordValue[]; timestamp: number }
>()

function getCacheKey(
    keyword: string,
    lookupValues: Record<string, string>
): string {
    const sortedKeys = Object.keys(lookupValues).sort()
    const parts = sortedKeys.map((k) => `${k}=${lookupValues[k]}`)
    return `${keyword}:${parts.join('|')}`
}

function getCachedOptions(cacheKey: string): ProductKeywordValue[] | null {
    const cached = optionsCache.get(cacheKey)
    if (!cached) return null

    if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
        optionsCache.delete(cacheKey)
        return null
    }

    return cached.options
}

function setCachedOptions(
    cacheKey: string,
    options: ProductKeywordValue[]
): void {
    if (optionsCache.size >= CACHE_MAX_SIZE) {
        const oldestKey = optionsCache.keys().next().value
        if (oldestKey) optionsCache.delete(oldestKey)
    }
    optionsCache.set(cacheKey, { options, timestamp: Date.now() })
}

// ============================================
// INDEXING
// ============================================

/**
 * Build indexed datasource for O(1) lookups
 * Call once when config loads
 */
export function buildDatasourceIndex(
    datasource: DatasourceMap
): IndexedDatasourceMap {
    const indexed: IndexedDatasourceMap = new Map()

    for (const [name, rows] of Object.entries(datasource)) {
        if (!rows || rows.length === 0) continue

        const indexes = new Map<string, Map<string, Set<number>>>()

        rows.forEach((row, rowIdx) => {
            for (const [col, val] of Object.entries(row)) {
                if (val === undefined || val === null) continue

                if (!indexes.has(col)) indexes.set(col, new Map())
                const colIndex = indexes.get(col)
                if (!colIndex) continue

                if (!colIndex.has(val)) colIndex.set(val, new Set())
                const valSet = colIndex.get(val)
                if (valSet) valSet.add(rowIdx)
            }
        })

        indexed.set(name, { rows, indexes })
    }

    return indexed
}

/**
 * Get rows from indexed datasource using O(1) lookup
 * For compound lookups, intersects results
 */
function getRowsByLookupIndexed(
    indexed: IndexedDatasource,
    lookupConditions: Array<{ column: string; value: string }>
): DatasourceRow[] {
    if (lookupConditions.length === 0) return indexed.rows

    let resultIndices: Set<number> | null = null

    for (const { column, value } of lookupConditions) {
        const colIndex = indexed.indexes.get(column)
        if (!colIndex) return []

        const matchingIndices = colIndex.get(value)
        if (!matchingIndices || matchingIndices.size === 0) return []

        if (resultIndices === null) {
            resultIndices = new Set(matchingIndices)
        } else {
            const newResult = new Set<number>()
            for (const idx of matchingIndices) {
                if (resultIndices.has(idx)) newResult.add(idx)
            }
            resultIndices = newResult
        }

        if (resultIndices.size === 0) return []
    }

    return resultIndices
        ? Array.from(resultIndices).map((i) => indexed.rows[i])
        : []
}

// ============================================
// LOOKUP PARSING
// ============================================

/**
 * Parse lookup condition and extract referenced keywords
 * "col_pr_pt=@PR_PT && col_a=@A" → ["PR_PT", "A"]
 */
export function parseLookupKeywords(lookup: string): string[] {
    if (!lookup) return []
    const matches = lookup.match(/@(\w+)/g)
    if (!matches) return []
    return matches.map((m) => m.substring(1))
}

/**
 * Parse lookup string into conditions with resolved values
 * Returns null if any referenced field is empty (no options should be shown)
 */
function parseLookupConditions(
    lookup: string,
    formData: Record<string, string>
): Array<{ column: string; value: string }> | null {
    if (!lookup) return []

    const conditions = lookup.split('&&').map((c) => c.trim())
    const result: Array<{ column: string; value: string }> = []

    for (const condition of conditions) {
        const match = condition.match(/^(\w+)\s*=\s*@(\w+)$/)
        if (!match) continue

        const [, columnName, keywordRef] = match
        const value = formData[keywordRef]

        if (value === undefined || value === '') return null

        result.push({ column: columnName, value })
    }

    return result
}

// ============================================
// OPTION EXTRACTION
// ============================================

/**
 * Get options from datasource with MAPPING type
 * Uses indexed lookup for O(1) performance
 */
export function getMappingOptionsIndexed(
    indexed: IndexedDatasource,
    fieldValueData: FieldValueData,
    formData: Record<string, string>,
    searchQuery?: string
): ProductKeywordValue[] {
    const { fieldvaluemetadata } = fieldValueData
    const { lookup, keywordvalue, keyworddisplay } = fieldvaluemetadata

    const conditions = parseLookupConditions(lookup || '', formData)
    if (conditions === null) return []

    const filteredRows = getRowsByLookupIndexed(indexed, conditions)

    const seenValues = new Set<string>()
    const options: ProductKeywordValue[] = []
    const query = searchQuery?.toLowerCase().trim()

    for (const row of filteredRows) {
        const value = row[keywordvalue]
        if (value === undefined || seenValues.has(value)) continue

        const displayCol =
            keyworddisplay === 'null' ? keywordvalue : keyworddisplay
        const display = row[displayCol] || value

        if (
            query &&
            !value.toLowerCase().includes(query) &&
            !display.toLowerCase().includes(query)
        ) {
            continue
        }

        seenValues.add(value)
        options.push({
            keyword: '',
            keywordvalue: value,
            keyworddisplay: display,
            defaultselected: false,
            keyvalsequence: options.length,
        })

        if (options.length >= MAX_DROPDOWN_OPTIONS) break
    }

    return options
}

/**
 * Get options with FILTERMAPPING type
 * Filters existing static options by datasource lookup
 */
export function getFilterMappingOptionsIndexed(
    indexed: IndexedDatasource,
    fieldValueData: FieldValueData,
    existingOptions: ProductKeywordValue[],
    formData: Record<string, string>
): ProductKeywordValue[] {
    const { fieldvaluemetadata } = fieldValueData
    const { lookup, keywordvalue } = fieldvaluemetadata

    const conditions = parseLookupConditions(lookup || '', formData)
    if (conditions === null) return []

    const filteredRows = getRowsByLookupIndexed(indexed, conditions)

    const validValues = new Set(
        filteredRows
            .map((row) => row[keywordvalue])
            .filter((v) => v !== undefined)
    )

    return existingOptions.filter((opt) => validValues.has(opt.keywordvalue))
}

/**
 * Get dynamic keyword options — main entry point for datasource-based dropdowns
 *
 * Checks chkfieldsource flag, resolves lookup conditions from formData,
 * and returns filtered options (max 200 to prevent UI freeze).
 */
export function getDynamicKeywordOptions(
    config: ProductConfig,
    keyword: string,
    formData: Record<string, string>,
    searchQuery?: string
): ProductKeywordValue[] {
    const field = config.keywords.find((k) => k.keyword === keyword)
    if (!field) return []

    // Not a datasource field → return static options
    if (!field.chkfieldsource || !field.fieldvaluedata?.length) {
        return config.keywordValues[keyword] || []
    }

    const indexedDatasource = config.indexedDatasource
    if (!indexedDatasource) return []

    // Build cache key from lookup keyword values
    const lookupKeywords = new Set<string>()
    field.fieldvaluedata.forEach((fvd) => {
        parseLookupKeywords(fvd.fieldvaluemetadata?.lookup || '').forEach((k) =>
            lookupKeywords.add(k)
        )
    })

    const lookupValues: Record<string, string> = {}
    lookupKeywords.forEach((k) => {
        lookupValues[k] = formData[k] || ''
    })

    // Check cache (search queries bypass cache)
    const cacheKey = getCacheKey(keyword, lookupValues)
    if (!searchQuery) {
        const cached = getCachedOptions(cacheKey)
        if (cached) return cached
    }

    const staticOptions = config.keywordValues[keyword] || []

    let resultOptions: ProductKeywordValue[] = []
    let hasMappingResult = false

    for (const fvd of field.fieldvaluedata) {
        const dsName = fvd.fieldvaluecode

        if (fvd.fieldvaluesourcetype === 'MAPPING' && !hasMappingResult) {
            const dsEntry = indexedDatasource.get(dsName)
            if (dsEntry) {
                resultOptions = getMappingOptionsIndexed(
                    dsEntry,
                    fvd,
                    formData,
                    searchQuery
                )
            }
            hasMappingResult = true
        } else if (fvd.fieldvaluesourcetype === 'FILTERMAPPING') {
            const optionsToFilter = hasMappingResult
                ? resultOptions
                : staticOptions
            const dsEntry = indexedDatasource.get(dsName)
            if (dsEntry) {
                resultOptions = getFilterMappingOptionsIndexed(
                    dsEntry,
                    fvd,
                    optionsToFilter,
                    formData
                )
            }
        }
    }

    const finalOptions = resultOptions.map((opt) => ({ ...opt, keyword }))

    if (!searchQuery) {
        setCachedOptions(cacheKey, finalOptions)
    }

    return finalOptions
}

/**
 * Get keywords that this field depends on for its datasource options
 * Used to know when to refresh dropdown options on field change
 */
export function getDatasourceDependencies(field: ProductKeyword): string[] {
    if (!field.chkfieldsource || !field.fieldvaluedata?.length) return []

    const dependencies = new Set<string>()
    for (const fvd of field.fieldvaluedata) {
        const lookup = fvd.fieldvaluemetadata?.lookup || ''
        parseLookupKeywords(lookup).forEach((k) => dependencies.add(k))
    }

    return Array.from(dependencies)
}

/**
 * Check if a keyword uses datasource for its options
 */
export function usesDatasource(field: ProductKeyword): boolean {
    return Boolean(field.chkfieldsource && field.fieldvaluedata?.length)
}
