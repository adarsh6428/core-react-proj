/**
 * Validation utilities for wizard steps
 */
import type { ProductKeyword } from '../services/types'

/**
 * Calculate age from date string (YYYY-MM-DD)
 */
export function calculateAge(dateStr: string): number {
    if (!dateStr) return 0
    const dob = new Date(dateStr)
    if (isNaN(dob.getTime())) return 0

    const today = new Date()
    let age = today.getFullYear() - dob.getFullYear()
    const monthDiff = today.getMonth() - dob.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--
    }
    return age
}

/**
 * Validate mandatory visible fields for given sections.
 * Returns a Set of keyword names that are empty but required.
 */
export function validateMandatoryFields(
    fields: ProductKeyword[],
    values: Record<string, string>,
    checkVisibility: (
        keyword: string,
        formData: Record<string, string>
    ) => boolean
): Set<string> {
    const errors = new Set<string>()

    for (const field of fields) {
        if (!field.ismandatory) continue
        if (!checkVisibility(field.keyword, values)) continue

        const value = values[field.keyword]
        if (!value || value.trim() === '') {
            errors.add(field.keyword)
        }
    }

    return errors
}

/**
 * Validate a numeric field's min/max range.
 * Returns an error message string or null if valid.
 */
export function validateRange(
    field: ProductKeyword,
    value: string
): string | null {
    if (!value) return null
    const num = parseFloat(value)
    if (isNaN(num)) return 'Must be a number'

    if (field.keyminvalue !== undefined && num < field.keyminvalue) {
        return `Minimum value is ${field.keyminvalue}`
    }
    if (field.keymaxvalue !== undefined && num > field.keymaxvalue) {
        return `Maximum value is ${field.keymaxvalue}`
    }
    return null
}

/**
 * Validate a text field's length constraints.
 * Returns an error message string or null if valid.
 */
export function validateLength(
    field: ProductKeyword,
    value: string
): string | null {
    if (!value) return null

    if (field.minlength && value.length < field.minlength) {
        return `Minimum length is ${field.minlength}`
    }
    if (field.maxlength && value.length > field.maxlength) {
        return `Maximum length is ${field.maxlength}`
    }
    return null
}
