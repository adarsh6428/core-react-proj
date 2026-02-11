/**
 * Product Configuration Helper Functions
 * Organizational getters for working with product configuration data
 *
 * All functions use pre-built Map indexes on ProductConfig for O(1) lookups
 * instead of scanning the full keywords array. Indexes are built once in
 * mapAPIResponse (api.ts).
 */
import type {
    ProductConfig,
    ProductKeyword,
    ProductKeywordValue,
} from './types'

// ============================================
// HELPERS: collect fields from multiple sections
// ============================================

/** Collect non-repeater fields from multiple sections via index, with a final sort */
function collectSectionFields(
    config: ProductConfig,
    sections: readonly string[]
): ProductKeyword[] {
    const result: ProductKeyword[] = []
    for (const section of sections) {
        const fields = config.keywordsBySection?.get(section)
        if (fields) {
            for (const k of fields) {
                if (k.keywordtype !== 'Repeater') result.push(k)
            }
        }
    }
    // Per-section arrays are pre-sorted, but merged result needs global sort
    if (sections.length > 1) {
        result.sort((a, b) => a.keysequence - b.keysequence)
    }
    return result
}

// ============================================
// KEYWORD LOOKUPS
// ============================================

/** Get keywords by section, sorted by keysequence */
export function getKeywordsBySection(
    config: ProductConfig,
    section: string,
    parentKeyword?: string
): ProductKeyword[] {
    const sectionFields = config.keywordsBySection?.get(section) ?? []
    // Already pre-sorted by keysequence
    if (parentKeyword !== undefined) {
        return sectionFields.filter((k) => k.parentkeyword === parentKeyword)
    }
    return sectionFields
}

/** Get addon flags for a coverage section */
export function getAddonFlags(
    config: ProductConfig,
    coverageSectionKeyword: string
): ProductKeyword[] {
    const sectionCode = coverageSectionKeyword.replace('_FLAG', '')
    // Original filters by keywordsection, so use keywordsBySection
    const sectionFields = config.keywordsBySection?.get(sectionCode) ?? []
    return sectionFields.filter(
        (k) => k.addonstype === 'ADDON' && k.keyword.endsWith('_FLAG')
    )
}

/** Get related fields for an addon (CVRAMT, PCT, MONTHS, LIMIT fields) */
export function getAddonRelatedFields(
    config: ProductConfig,
    addonKeyword: string
): ProductKeyword[] {
    const coverageCode = addonKeyword.replace('_FLAG', '')
    const coverageFields = config.keywordsByCoverage?.get(coverageCode) ?? []
    return coverageFields.filter(
        (k) => k.addonstype === 'ADDON' && !k.keyword.endsWith('_FLAG')
    )
}

/** Get repeaters for a coverage section */
export function getRepeaters(
    config: ProductConfig,
    coverageCode: string
): ProductKeyword[] {
    const coverageFields = config.keywordsByCoverage?.get(coverageCode) ?? []
    return coverageFields.filter((k) => k.keywordtype === 'Repeater')
}

/** Get child fields for a repeater */
export function getRepeaterChildFields(
    config: ProductConfig,
    repeaterKeyword: string
): ProductKeyword[] {
    const children = config.keywordsByParent?.get(repeaterKeyword) ?? []
    return children.filter((k) => k.keywordtype !== 'Repeater')
}

/** Get dropdown options for a keyword */
export function getKeywordOptions(
    config: ProductConfig,
    keyword: string
): ProductKeywordValue[] {
    return config.keywordValues[keyword] || []
}

/** Get coverage fields for a specific coverage code */
export function getCoverageFields(
    config: ProductConfig,
    coverageCode: string
): ProductKeyword[] {
    const coverageFields = config.keywordsByCoverage?.get(coverageCode) ?? []
    // Already pre-sorted by keysequence
    const sectionFields = coverageFields.filter(
        (k) => k.keywordtype !== 'Repeater' && !k.parentkeyword
    )
    const addonFlags = coverageFields.filter(
        (k) => k.addonstype === 'ADDON' && k.keyword.endsWith('_FLAG')
    )
    return [...sectionFields, ...addonFlags]
}

/** Proposer-related section names (all variations) */
export const PROPOSER_SECTIONS = [
    'PROPOSER',
    'INSURED',
    'CUSTOMER',
    'PROPOSERSECTION',
    'PROPOSER_INFO',
    'PROPOSER_CONTACT',
    'PROPOSER_KYC',
    'PROPOSER_ADDRESS',
    'PROPOSER_COMMUNICATION',
    'PROPOSER_PAYMENT',
]

/** Get proposer-related fields */
export function getProposerFields(config: ProductConfig): ProductKeyword[] {
    return collectSectionFields(config, PROPOSER_SECTIONS)
}

/** Get policy-level fields */
export function getPolicyFields(config: ProductConfig): ProductKeyword[] {
    return collectSectionFields(config, POLICY_SECTIONS)
}

const POLICY_SECTIONS = [
    'POLICYINFO',
    'POLICY',
    'PERIOD',
    'PARTY',
    'PERIODOFINS',
    'PARTIES',
] as const

/** Get history-related fields */
export function getHistoryFields(config: ProductConfig): ProductKeyword[] {
    return collectSectionFields(config, HISTORY_SECTIONS)
}

const HISTORY_SECTIONS = ['HISTORY', 'CLAIMS', 'CLAIMSINFO'] as const

/** Get fields for specific page sections */
export function getPageFields(
    config: ProductConfig,
    pageSections: string[]
): ProductKeyword[] {
    return collectSectionFields(config, pageSections)
}

/** Get fields grouped by parent keyword */
export function getFieldsGroupedByParent(
    config: ProductConfig,
    section: string
): Record<string, ProductKeyword[]> {
    const sectionFields = config.keywordsBySection?.get(section) ?? []
    const grouped: Record<string, ProductKeyword[]> = { _root: [] }

    for (const field of sectionFields) {
        const parent = field.parentkeyword || '_root'
        if (!grouped[parent]) grouped[parent] = []
        grouped[parent].push(field)
    }
    // Already pre-sorted by keysequence from the index
    return grouped
}

/** Filter formData to only include proposer-related fields */
export function filterProposerData(
    config: ProductConfig,
    formData: Record<string, unknown>
): Record<string, unknown> {
    const proposerKeywords = new Set(
        getProposerFields(config).map((k) => k.keyword.toUpperCase())
    )

    const filtered: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(formData)) {
        if (proposerKeywords.has(key.toUpperCase())) {
            filtered[key] = value
        }
    }

    return filtered
}
