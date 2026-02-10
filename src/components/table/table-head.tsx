import type { ReactNode } from 'react'

import { Checkbox } from '@/components/checkbox'

import type { SortState, TableSize } from './table'

export interface Column<T> {
    key: keyof T & string
    header: ReactNode
    sortable?: boolean
    width?: string | number
    minWidth?: string | number
    align?: 'left' | 'center' | 'right'
    render?: (value: T[keyof T], row: T, index: number) => ReactNode
    headerRender?: () => ReactNode
}

interface TableHeadProps<T> {
    columns: Column<T>[]
    size: TableSize
    sortState: SortState<T> | null
    onSort: (key: keyof T & string) => void
    selectionMode: 'none' | 'single' | 'multiple'
    allSelected: boolean
    someSelected: boolean
    onSelectAll: () => void
    expandable: boolean
    hasDetailPanel: boolean
    sticky?: boolean
    mobileHidden?: boolean
}

const headerSizeClasses = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-4 py-3 text-xs',
    lg: 'px-4 py-4 text-sm',
} as const

const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
} as const

function SortIcon({ direction }: { direction: 'asc' | 'desc' | null }) {
    return (
        <svg
            className="ml-1 inline-block h-4 w-4 text-muted-foreground"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
        >
            {direction === 'asc' ? (
                <path d="M12 19V5m-7 7 7-7 7 7" />
            ) : direction === 'desc' ? (
                <path d="M12 5v14m7-7-7 7-7-7" />
            ) : (
                <>
                    <path d="M7 15l5 5 5-5" opacity="0.4" />
                    <path d="M7 9l5-5 5 5" opacity="0.4" />
                </>
            )}
        </svg>
    )
}

export function TableHead<T>({
    columns,
    size,
    sortState,
    onSort,
    selectionMode,
    allSelected,
    someSelected,
    onSelectAll,
    expandable,
    hasDetailPanel,
    sticky = false,
    mobileHidden = false,
}: TableHeadProps<T>) {
    const theadClasses = [
        'border-b border-border bg-surface-elevated',
        sticky ? 'sticky top-0 z-10' : '',
        mobileHidden ? 'hidden sm:table-header-group' : '',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <thead className={theadClasses}>
            <tr>
                {selectionMode === 'multiple' && (
                    <th className={['w-12', headerSizeClasses[size]].join(' ')}>
                        <Checkbox
                            size="sm"
                            checked={allSelected}
                            indeterminate={someSelected && !allSelected}
                            onChange={onSelectAll}
                            aria-label={
                                allSelected
                                    ? 'Deselect all rows'
                                    : 'Select all rows'
                            }
                        />
                    </th>
                )}
                {(expandable || hasDetailPanel) && (
                    <th
                        className={['w-10', headerSizeClasses[size]].join(' ')}
                        aria-label="Expand"
                    />
                )}
                {columns.map((column) => {
                    const sortDirection =
                        sortState?.key === column.key
                            ? sortState.direction
                            : null

                    const ariaSortValue =
                        sortDirection === 'asc'
                            ? ('ascending' as const)
                            : sortDirection === 'desc'
                              ? ('descending' as const)
                              : ('none' as const)

                    const thClasses = [
                        'font-semibold uppercase tracking-wider text-muted-foreground',
                        headerSizeClasses[size],
                        alignClasses[column.align ?? 'left'],
                    ].join(' ')

                    const style: React.CSSProperties = {}
                    if (column.width) {
                        style.width =
                            typeof column.width === 'number'
                                ? `${column.width}px`
                                : column.width
                    }
                    if (column.minWidth) {
                        style.minWidth =
                            typeof column.minWidth === 'number'
                                ? `${column.minWidth}px`
                                : column.minWidth
                    }

                    return (
                        <th
                            key={column.key}
                            className={thClasses}
                            style={
                                Object.keys(style).length > 0
                                    ? style
                                    : undefined
                            }
                            aria-sort={
                                column.sortable ? ariaSortValue : undefined
                            }
                        >
                            {column.headerRender ? (
                                column.headerRender()
                            ) : column.sortable ? (
                                <button
                                    type="button"
                                    className={[
                                        'inline-flex items-center gap-1 transition-colors duration-fast',
                                        'hover:text-foreground',
                                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                                    ].join(' ')}
                                    onClick={() => onSort(column.key)}
                                >
                                    {column.header}
                                    <SortIcon direction={sortDirection} />
                                </button>
                            ) : (
                                column.header
                            )}
                        </th>
                    )
                })}
            </tr>
        </thead>
    )
}
