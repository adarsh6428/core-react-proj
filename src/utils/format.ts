/**
 * Format a number as currency
 */
export function formatCurrency(
    value: number,
    currency = 'USD',
    locale = 'en-US'
): string {
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
    }).format(value)
}

/**
 * Format a number with decimal places
 */
export function formatNumber(value: number, decimals = 2): string {
    return value.toFixed(decimals)
}

/**
 * Truncate text to a specified length
 */
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + '...'
}
