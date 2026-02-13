/**
 * DynamicRepeater — Renders repeatable field groups
 * For fields with maxrepeatercount > 0, allows N copies of child fields.
 */
import { Tooltip } from '@nvest-solutions/common-react-components'
import { useCallback } from 'react'
import { LuTrash2 } from 'react-icons/lu'

import { useProductConfig } from '../context'
import type { ProductKeyword, ProductKeywordValue } from '../services/types'

import { DynamicField } from './dynamic-field'

export type RepeaterRecord = Record<string, string>

interface DynamicRepeaterProps {
    repeaterField: ProductKeyword
    childFields: ProductKeyword[]
    records: RepeaterRecord[]
    onRecordsChange: (records: RepeaterRecord[]) => void
    getOptions: (keyword: string) => ProductKeywordValue[]
    recordLabel?: string
    readOnly?: boolean
    errorFields?: Set<string>
}

export function DynamicRepeater({
    repeaterField,
    childFields,
    records,
    onRecordsChange,
    getOptions,
    recordLabel = 'Record',
    readOnly = false,
    errorFields,
}: DynamicRepeaterProps) {
    const { getFieldUIType } = useProductConfig()
    const maxCount = repeaterField.maxrepeatercount || 10

    const addRecord = useCallback(() => {
        if (records.length >= maxCount) return
        const empty: RepeaterRecord = {}
        childFields.forEach((f) => {
            empty[f.keyword] = ''
        })
        onRecordsChange([...records, empty])
    }, [records, maxCount, childFields, onRecordsChange])

    const removeRecord = useCallback(
        (index: number) => {
            onRecordsChange(records.filter((_, i) => i !== index))
        },
        [records, onRecordsChange]
    )

    const updateRecord = useCallback(
        (index: number, keyword: string, value: string) => {
            const updated = [...records]
            updated[index] = { ...updated[index], [keyword]: value }
            onRecordsChange(updated)
        },
        [records, onRecordsChange]
    )

    return (
        <div className="space-y-3" data-keyword={repeaterField.keyword}>
            <div className="flex items-center justify-between">
                <h5 className="text-sm font-medium text-foreground">
                    {repeaterField.keywordcaption}
                </h5>
                {!readOnly && records.length < maxCount && (
                    <button
                        type="button"
                        onClick={addRecord}
                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                        + Add {recordLabel}
                    </button>
                )}
            </div>

            {records.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center border border-dashed border-border rounded-lg">
                    No {recordLabel.toLowerCase()}s added yet
                </p>
            )}

            {records.map((record, index) => (
                <div
                    key={index}
                    className="border border-border rounded-lg p-4 space-y-3"
                >
                    {!readOnly && (
                        <div className="flex justify-end">
                            <Tooltip content="Delete">
                                <button
                                    type="button"
                                    onClick={() => removeRecord(index)}
                                    className="p-1.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
                                    aria-label={`Remove ${recordLabel} ${index + 1}`}
                                >
                                    <LuTrash2 className="size-4" />
                                </button>
                            </Tooltip>
                        </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {childFields.map((childField) => {
                            const kwOptions = getOptions(childField.keyword)
                            const fieldUIType = getFieldUIType(childField)
                            return (
                                <DynamicField
                                    key={childField.keyword}
                                    field={childField}
                                    value={record[childField.keyword] || ''}
                                    onChange={(val) =>
                                        updateRecord(
                                            index,
                                            childField.keyword,
                                            val
                                        )
                                    }
                                    options={kwOptions}
                                    fieldUIType={fieldUIType}
                                    error={
                                        errorFields?.has(
                                            `${repeaterField.keyword}__${index}__${childField.keyword}`
                                        )
                                            ? 'Required'
                                            : undefined
                                    }
                                    readOnly={readOnly}
                                />
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    )
}
