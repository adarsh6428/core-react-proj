import { memo, type ReactNode } from 'react'

import { Checkbox } from '@/components/checkbox'

import type { TableSize } from './table'
import { TableCell } from './table-cell'
import type { Column } from './table-head'

export interface TableRowData {
    children?: TableRowData[]
}

interface TableRowProps<T extends TableRowData> {
    row: T
    rowKey: string
    columns: Column<T>[]
    index: number
    size: TableSize
    variant: 'default' | 'striped' | 'bordered'
    selectionMode: 'none' | 'single' | 'multiple'
    isSelected: boolean
    onSelect: (key: string) => void
    expandable: boolean
    isExpanded: boolean
    onToggleExpand: (key: string) => void
    renderDetail?: (row: T) => ReactNode
    hasDetailPanel: boolean
    depth: number
    style?: React.CSSProperties
    cardOnMobile?: boolean
}

const rowSizeClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
} as const

const mdRowSizeClasses = {
    sm: 'md:h-8',
    md: 'md:h-10',
    lg: 'md:h-12',
} as const

function ChevronIcon({ expanded }: { expanded: boolean }) {
    return (
        <svg
            className={[
                'h-4 w-4 text-muted-foreground transition-transform duration-fast',
                'motion-safe:transition-transform',
                expanded ? 'rotate-90' : '',
            ].join(' ')}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
        >
            <path d="M9 18l6-6-6-6" />
        </svg>
    )
}

export const TableRow = memo(function TableRow<T extends TableRowData>({
    row,
    rowKey,
    columns,
    index,
    size,
    variant,
    selectionMode,
    isSelected,
    onSelect,
    expandable,
    isExpanded,
    onToggleExpand,
    renderDetail,
    hasDetailPanel,
    depth,
    style,
    cardOnMobile = false,
}: TableRowProps<T>) {
    const hasChildren =
        expandable && Array.isArray(row.children) && row.children.length > 0
    const canExpand = hasChildren || (hasDetailPanel && renderDetail)

    const rowClasses = cardOnMobile
        ? [
              // Mobile: card layout with better spacing
              'block rounded-xl border border-border mb-4 p-4 shadow-sm',
              // Tablet and Desktop: normal table row
              'sm:table-row sm:rounded-none sm:border-x-0 sm:border-t-0 sm:border-b sm:mb-0 sm:p-0 sm:shadow-none',
              mdRowSizeClasses[size],
              'transition-colors duration-fast',
              variant === 'striped' && index % 2 === 1
                  ? 'bg-surface-elevated'
                  : 'bg-surface',
              variant === 'bordered' ? 'sm:border sm:border-border' : '',
              isSelected
                  ? 'bg-primary/5 ring-2 ring-primary/20'
                  : 'hover:bg-foreground/5',
              selectionMode === 'single' ? 'cursor-pointer' : '',
          ]
              .filter(Boolean)
              .join(' ')
        : [
              'border-b border-border transition-colors duration-fast',
              rowSizeClasses[size],
              variant === 'striped' && index % 2 === 1
                  ? 'bg-surface-elevated'
                  : '',
              variant === 'bordered' ? 'border border-border' : '',
              isSelected ? 'bg-primary/5' : 'hover:bg-foreground/5',
              selectionMode === 'single' ? 'cursor-pointer' : '',
          ]
              .filter(Boolean)
              .join(' ')

    const handleRowClick = () => {
        if (selectionMode === 'single') {
            onSelect(rowKey)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === ' ' && selectionMode !== 'none') {
            e.preventDefault()
            onSelect(rowKey)
        }
        if (e.key === 'Enter' && canExpand) {
            e.preventDefault()
            onToggleExpand(rowKey)
        }
    }

    const totalCols =
        columns.length +
        (selectionMode === 'multiple' ? 1 : 0) +
        (expandable || hasDetailPanel ? 1 : 0)

    const checkboxClasses = cardOnMobile
        ? 'flex items-center justify-between gap-3 px-0 py-2 sm:table-cell sm:w-12 sm:px-4 sm:py-2'
        : 'w-12 px-4 py-2'

    const expandClasses = cardOnMobile
        ? 'flex items-center px-0 py-2 sm:table-cell sm:w-10 sm:px-2 sm:py-2'
        : 'w-10 px-2 py-2'

    return (
        <>
            <tr
                className={rowClasses}
                style={style}
                aria-selected={
                    selectionMode !== 'none' ? isSelected : undefined
                }
                aria-expanded={canExpand ? isExpanded : undefined}
                aria-level={expandable ? depth + 1 : undefined}
                tabIndex={0}
                onClick={handleRowClick}
                onKeyDown={handleKeyDown}
            >
                {selectionMode === 'multiple' && (
                    <td className={checkboxClasses}>
                        {cardOnMobile && (
                            <span className="w-24 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:hidden">
                                Select
                            </span>
                        )}
                        <Checkbox
                            size="sm"
                            checked={isSelected}
                            onChange={() => onSelect(rowKey)}
                            aria-label={`Select row ${rowKey}`}
                        />
                    </td>
                )}
                {(expandable || hasDetailPanel) && (
                    <td className={expandClasses}>
                        {canExpand && (
                            <button
                                type="button"
                                className={[
                                    'inline-flex items-center justify-center rounded p-1',
                                    'transition-colors duration-fast',
                                    'hover:bg-foreground/10',
                                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                                ].join(' ')}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onToggleExpand(rowKey)
                                }}
                                aria-label={
                                    isExpanded
                                        ? `Collapse row ${rowKey}`
                                        : `Expand row ${rowKey}`
                                }
                            >
                                <ChevronIcon expanded={isExpanded} />
                            </button>
                        )}
                    </td>
                )}
                {columns.map((column, colIndex) => (
                    <TableCell
                        key={column.key}
                        align={column.align}
                        mobileLabel={cardOnMobile ? column.header : undefined}
                    >
                        <span
                            style={
                                colIndex === 0 && depth > 0
                                    ? { paddingLeft: `${depth * 1.5}rem` }
                                    : undefined
                            }
                        >
                            {column.render
                                ? column.render(
                                      row[column.key] as T[keyof T],
                                      row,
                                      index
                                  )
                                : String(row[column.key] ?? '')}
                        </span>
                    </TableCell>
                ))}
            </tr>
            {/* Detail panel */}
            {hasDetailPanel && renderDetail && isExpanded && !hasChildren && (
                <tr className={cardOnMobile ? 'block sm:table-row' : ''}>
                    <td
                        colSpan={totalCols}
                        className={[
                            'border-b border-border bg-surface-elevated px-4 py-3',
                            cardOnMobile ? 'block sm:table-cell' : '',
                        ].join(' ')}
                    >
                        <div
                            className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-normal motion-safe:transition-[grid-template-rows]"
                            aria-labelledby={`row-${rowKey}`}
                        >
                            {renderDetail(row)}
                        </div>
                    </td>
                </tr>
            )}
        </>
    )
}) as <T extends TableRowData>(props: TableRowProps<T>) => React.JSX.Element
