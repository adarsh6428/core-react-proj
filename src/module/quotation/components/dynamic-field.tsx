/**
 * DynamicField — Renders a form field dynamically based on ProductKeyword definition
 *
 * Maps API keywordtype to the project's component library:
 * - TextBox → TextField
 * - List (2 Y/N) → Toggle
 * - List (3+) → Dropdown
 * - Decimal/Integer → TextField (number/amount)
 * - Date → DatePicker
 * - TextArea → Textarea
 * - DateRange → Read-only text
 */
import { memo, useMemo } from 'react'

import { DatePicker } from '@/components/date-picker'
import { Dropdown } from '@/components/dropdown'
import { FormControl } from '@/components/form-control'
import { TextField } from '@/components/text-field'
import { Textarea } from '@/components/textarea'
import { Toggle } from '@/components/toggle'

import type { FieldUIType } from '../services/field-utils'
import type { ProductKeyword, ProductKeywordValue } from '../services/types'

type FieldOption = Pick<ProductKeywordValue, 'keywordvalue' | 'keyworddisplay'>

export interface DynamicFieldProps {
    field: ProductKeyword
    value: string
    onChange: (value: string) => void
    options?: FieldOption[]
    fieldUIType: FieldUIType
    disabled?: boolean
    error?: string
    readOnly?: boolean
    isVisible?: boolean
}

function DynamicFieldComponent({
    field,
    value,
    onChange,
    options = [],
    fieldUIType,
    disabled = false,
    error,
    readOnly = false,
    isVisible = true,
}: DynamicFieldProps) {
    // Map options to Dropdown format
    const dropdownOptions = useMemo(
        () =>
            options.map((opt) => ({
                value: opt.keywordvalue,
                label: opt.keyworddisplay,
            })),
        [options]
    )

    if (!isVisible) return null

    // Read-only display
    if (readOnly) {
        return (
            <div data-keyword={field.keyword}>
                <span className="text-sm text-muted-foreground">
                    {field.keywordcaption}
                </span>
                <p className="font-medium text-foreground">
                    {getDisplayValue(value, options, fieldUIType)}
                </p>
            </div>
        )
    }

    const label = field.keywordcaption
    const required = field.ismandatory
    const isDisabled =
        disabled || field.defaultuibehavior?.toUpperCase() === 'DISABLE'
    const id = field.keyword

    switch (fieldUIType) {
        case 'yesno':
            return (
                <div data-keyword={field.keyword}>
                    <Toggle
                        id={id}
                        label={label}
                        checked={value === 'Y' || value === 'YES'}
                        onChange={(checked) => onChange(checked ? 'Y' : 'N')}
                        disabled={isDisabled}
                        error={error}
                    />
                </div>
            )

        case 'gender':
        case 'select':
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <Dropdown
                        id={id}
                        options={dropdownOptions}
                        value={value}
                        onChange={(val) => onChange(val)}
                        disabled={isDisabled}
                        placeholder={`Select ${label.toLowerCase()}`}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )

        case 'date': {
            // Convert string (YYYY-MM-DD) ↔ Date
            const dateValue = value ? new Date(value + 'T00:00:00') : null
            const minDate = field.keyminvalue
                ? new Date(String(field.keyminvalue))
                : undefined
            const maxDate = field.keymaxvalue
                ? new Date(String(field.keymaxvalue))
                : undefined

            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <DatePicker
                        id={id}
                        value={dateValue}
                        onChange={(date) => {
                            if (date) {
                                const y = date.getFullYear()
                                const m = String(date.getMonth() + 1).padStart(
                                    2,
                                    '0'
                                )
                                const d = String(date.getDate()).padStart(
                                    2,
                                    '0'
                                )
                                onChange(`${y}-${m}-${d}`)
                            } else {
                                onChange('')
                            }
                        }}
                        disabled={isDisabled}
                        minDate={minDate}
                        maxDate={maxDate}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )
        }

        case 'daterange':
            return (
                <FormControl id={id} label={label}>
                    <div className="flex h-10 items-center rounded-md border border-border bg-muted px-3 text-sm text-muted-foreground">
                        {value || '-'}
                    </div>
                </FormControl>
            )

        case 'calculatedAge':
            return (
                <FormControl id={id} label={label}>
                    <div className="flex h-10 items-center rounded-md border border-border bg-muted px-3 text-sm font-medium text-foreground">
                        {value ? `${value} years` : '-'}
                    </div>
                </FormControl>
            )

        case 'currency':
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <TextField
                        id={id}
                        fieldType="amount"
                        value={value}
                        onChange={(e) => {
                            const numericValue = e.target.value.replace(
                                /[^\d]/g,
                                ''
                            )
                            onChange(numericValue)
                        }}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        disabled={isDisabled}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )

        case 'integer':
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <TextField
                        id={id}
                        fieldType="number"
                        value={value}
                        onChange={(e) => {
                            const digits = e.target.value.replace(/[^0-9]/g, '')
                            onChange(digits)
                        }}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        min={field.keyminvalue}
                        max={field.keymaxvalue}
                        minLength={field.minlength ?? undefined}
                        maxLength={field.maxlength ?? undefined}
                        disabled={isDisabled}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )

        case 'number':
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <TextField
                        id={id}
                        fieldType="number"
                        value={value}
                        onChange={(e) => {
                            // Allow digits and single decimal point
                            const filtered = e.target.value.replace(
                                /[^0-9.]/g,
                                ''
                            )
                            const parts = filtered.split('.')
                            const sanitized =
                                parts.length > 2
                                    ? parts[0] + '.' + parts.slice(1).join('')
                                    : filtered
                            onChange(sanitized)
                        }}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        min={field.keyminvalue}
                        max={field.keymaxvalue}
                        disabled={isDisabled}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )

        case 'textarea':
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                    className="col-span-full"
                >
                    <Textarea
                        id={id}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        maxLength={field.maxlength ?? undefined}
                        disabled={isDisabled}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )

        default:
            // text
            return (
                <FormControl
                    id={id}
                    label={label}
                    required={required}
                    error={error}
                >
                    <TextField
                        id={id}
                        fieldType="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        minLength={field.minlength ?? undefined}
                        maxLength={field.maxlength ?? undefined}
                        disabled={isDisabled}
                        aria-invalid={!!error}
                    />
                </FormControl>
            )
    }
}

function getDisplayValue(
    value: string,
    options: FieldOption[],
    fieldUIType: FieldUIType
): string {
    if (!value) return '-'

    if (fieldUIType === 'yesno') {
        return value === 'Y' || value === 'YES' ? 'Yes' : 'No'
    }

    if (options.length > 0) {
        const opt = options.find((o) => o.keywordvalue === value)
        if (opt) return opt.keyworddisplay
    }

    return value
}

export const DynamicField = memo(DynamicFieldComponent, (prev, next) => {
    return (
        prev.value === next.value &&
        prev.onChange === next.onChange &&
        prev.error === next.error &&
        prev.disabled === next.disabled &&
        prev.isVisible === next.isVisible &&
        prev.readOnly === next.readOnly &&
        prev.fieldUIType === next.fieldUIType &&
        prev.field.keyword === next.field.keyword &&
        prev.options?.length === next.options?.length
    )
})
