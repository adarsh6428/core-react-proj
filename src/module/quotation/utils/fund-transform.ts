/**
 * Fund allocation transform utilities (Life/ULIP)
 *
 * Transforms between flat form keys and structured fund detail arrays.
 * Convention: FUND_{code}_ALLOC = percentage in formData
 */

export const FUND_ALLOC_PREFIX = 'FUND_'
export const FUND_ALLOC_SUFFIX = '_ALLOC'

export interface FundDetail {
    fundCode: string
    fundName: string
    allocation: number
}

/**
 * Extract fund allocation entries from flat formData.
 * Keys matching FUND_{code}_ALLOC are treated as allocation percentages.
 */
export function extractFundAllocations(
    formData: Record<string, string>
): FundDetail[] {
    const funds: FundDetail[] = []

    for (const [key, value] of Object.entries(formData)) {
        if (
            key.startsWith(FUND_ALLOC_PREFIX) &&
            key.endsWith(FUND_ALLOC_SUFFIX)
        ) {
            const code = key.slice(
                FUND_ALLOC_PREFIX.length,
                key.length - FUND_ALLOC_SUFFIX.length
            )
            const allocation = parseFloat(value) || 0
            if (code && allocation > 0) {
                funds.push({
                    fundCode: code,
                    fundName: formData[`FUND_${code}_NAME`] || code,
                    allocation,
                })
            }
        }
    }

    return funds.sort((a, b) => b.allocation - a.allocation)
}

/**
 * Flatten fund detail array back into formData keys.
 */
export function flattenFundAllocations(
    funds: FundDetail[]
): Record<string, string> {
    const result: Record<string, string> = {}

    for (const fund of funds) {
        result[`${FUND_ALLOC_PREFIX}${fund.fundCode}${FUND_ALLOC_SUFFIX}`] =
            String(fund.allocation)
        if (fund.fundName !== fund.fundCode) {
            result[`FUND_${fund.fundCode}_NAME`] = fund.fundName
        }
    }

    return result
}

/**
 * Validate that total fund allocation equals 100%.
 * Returns the total allocation percentage.
 */
export function getTotalFundAllocation(
    formData: Record<string, string>
): number {
    return extractFundAllocations(formData).reduce(
        (sum, f) => sum + f.allocation,
        0
    )
}
