/**
 * Product Configuration Helper Functions
 * Organizational getters for working with product configuration data
 */
import type {
    ProductConfig,
    ProductKeyword,
    ProductKeywordValue,
} from './types'

/** Get keywords by section, sorted by keysequence */
export function getKeywordsBySection(
    config: ProductConfig,
    section: string,
    parentKeyword?: string
): ProductKeyword[] {
    return config.keywords
        .filter((k) => {
            if (k.keywordsection !== section) return false
            if (
                parentKeyword !== undefined &&
                k.parentkeyword !== parentKeyword
            )
                return false
            return true
        })
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get addon flags for a coverage section */
export function getAddonFlags(
    config: ProductConfig,
    coverageSectionKeyword: string
): ProductKeyword[] {
    const sectionCode = coverageSectionKeyword.replace('_FLAG', '')

    return config.keywords
        .filter(
            (k) =>
                k.keywordsection === sectionCode &&
                k.addonstype === 'ADDON' &&
                k.keyword.endsWith('_FLAG')
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get related fields for an addon (CVRAMT, PCT, MONTHS, LIMIT fields) */
export function getAddonRelatedFields(
    config: ProductConfig,
    addonKeyword: string
): ProductKeyword[] {
    const coverageCode = addonKeyword.replace('_FLAG', '')

    return config.keywords.filter(
        (k) =>
            k.coveragecode === coverageCode &&
            k.addonstype === 'ADDON' &&
            !k.keyword.endsWith('_FLAG')
    )
}

/** Get repeaters for a coverage section */
export function getRepeaters(
    config: ProductConfig,
    coverageCode: string
): ProductKeyword[] {
    return config.keywords
        .filter(
            (k) =>
                k.coveragecode === coverageCode && k.keywordtype === 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get child fields for a repeater */
export function getRepeaterChildFields(
    config: ProductConfig,
    repeaterKeyword: string
): ProductKeyword[] {
    return config.keywords
        .filter(
            (k) =>
                k.parentkeyword === repeaterKeyword &&
                k.keywordtype !== 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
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
    const sectionFields = config.keywords
        .filter(
            (k) =>
                k.coveragecode === coverageCode &&
                k.keywordtype !== 'Repeater' &&
                !k.parentkeyword
        )
        .sort((a, b) => a.keysequence - b.keysequence)

    const addonFlags = config.keywords
        .filter(
            (k) =>
                k.coveragecode === coverageCode &&
                k.addonstype === 'ADDON' &&
                k.keyword.endsWith('_FLAG')
        )
        .sort((a, b) => a.keysequence - b.keysequence)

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
    return config.keywords
        .filter(
            (k) =>
                PROPOSER_SECTIONS.includes(k.keywordsection) &&
                k.keywordtype !== 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get policy-level fields */
export function getPolicyFields(config: ProductConfig): ProductKeyword[] {
    const policySections = [
        'POLICYINFO',
        'POLICY',
        'PERIOD',
        'PARTY',
        'PERIODOFINS',
        'PARTIES',
    ]
    return config.keywords
        .filter(
            (k) =>
                policySections.includes(k.keywordsection) &&
                k.keywordtype !== 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get history-related fields */
export function getHistoryFields(config: ProductConfig): ProductKeyword[] {
    const historySections = ['HISTORY', 'CLAIMS', 'CLAIMSINFO']
    return config.keywords
        .filter(
            (k) =>
                historySections.includes(k.keywordsection) &&
                k.keywordtype !== 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get fields for specific page sections */
export function getPageFields(
    config: ProductConfig,
    pageSections: string[]
): ProductKeyword[] {
    return config.keywords
        .filter(
            (k) =>
                pageSections.includes(k.keywordsection) &&
                k.keywordtype !== 'Repeater'
        )
        .sort((a, b) => a.keysequence - b.keysequence)
}

/** Get fields grouped by parent keyword */
export function getFieldsGroupedByParent(
    config: ProductConfig,
    section: string
): Record<string, ProductKeyword[]> {
    const sectionFields = config.keywords.filter(
        (k) => k.keywordsection === section
    )

    const grouped: Record<string, ProductKeyword[]> = { _root: [] }

    sectionFields.forEach((field) => {
        const parent = field.parentkeyword || '_root'
        if (!grouped[parent]) grouped[parent] = []
        grouped[parent].push(field)
    })

    for (const key of Object.keys(grouped)) {
        grouped[key].sort((a, b) => a.keysequence - b.keysequence)
    }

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
