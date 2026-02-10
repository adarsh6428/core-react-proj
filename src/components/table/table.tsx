import {
    useCallback,
    useMemo,
    type HTMLAttributes,
    type ReactNode,
} from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'
import { useMediaQuery } from '@/hooks/use-media-query'
import {
    useVirtualizer,
    type VirtualizationConfig,
} from '@/hooks/use-virtualizer'

import type { Column } from './table-head'
export type { Column } from './table-head'
import { TableHead } from './table-head'
import { TablePagination, type PaginationConfig } from './table-pagination'
import { TableRow, type TableRowData } from './table-row'

// ── Public types ──────────────────────────────────────────────

export const TABLE_SIZES = ['sm', 'md', 'lg'] as const
export type TableSize = (typeof TABLE_SIZES)[number]

export const TABLE_VARIANTS = ['default', 'striped', 'bordered'] as const
export type TableVariant = (typeof TABLE_VARIANTS)[number]

export interface SortState<T> {
    key: keyof T & string
    direction: 'asc' | 'desc'
}

export interface TableProps<T extends TableRowData> extends Omit<
    HTMLAttributes<HTMLTableElement>,
    'children'
> {
    columns: Column<T>[]
    data: T[]
    rowKey: keyof T | ((row: T) => string)
    size?: TableSize
    variant?: TableVariant

    // Sorting
    sortBy?: SortState<T>
    defaultSortBy?: SortState<T>
    onSortChange?: (sort: SortState<T>) => void

    // Selection
    selectionMode?: 'none' | 'single' | 'multiple'
    selectedKeys?: string[]
    defaultSelectedKeys?: string[]
    onSelectionChange?: (keys: string[]) => void

    // Expansion — tree rows
    expandable?: boolean
    expandedKeys?: string[]
    defaultExpandedKeys?: string[]
    onExpandChange?: (keys: string[]) => void

    // Detail panel
    renderDetail?: (row: T) => ReactNode

    // Pagination & virtualization
    pagination?: PaginationConfig
    virtualization?: VirtualizationConfig

    // States
    loading?: boolean
    emptyState?: ReactNode

    className?: string
    /** Enable responsive behavior (stacked cards on small screens) */
    responsive?: boolean
}

// ── Helpers ───────────────────────────────────────────────────

function getRowKey<T>(
    row: T,
    rowKeyProp: keyof T | ((row: T) => string)
): string {
    if (typeof rowKeyProp === 'function') {
        return rowKeyProp(row)
    }
    return String(row[rowKeyProp])
}

function flattenRows<T extends TableRowData>(
    rows: T[],
    expandedKeys: string[],
    rowKeyProp: keyof T | ((row: T) => string),
    depth = 0
): Array<{ row: T; depth: number }> {
    const result: Array<{ row: T; depth: number }> = []
    for (const row of rows) {
        result.push({ row, depth })
        const key = getRowKey(row, rowKeyProp)
        if (
            expandedKeys.includes(key) &&
            Array.isArray(row.children) &&
            row.children.length > 0
        ) {
            const childRows = flattenRows(
                row.children as T[],
                expandedKeys,
                rowKeyProp,
                depth + 1
            )
            result.push(...childRows)
        }
    }
    return result
}

// ── Component ─────────────────────────────────────────────────

export function Table<T extends TableRowData>({
    columns,
    data,
    rowKey: rowKeyProp,
    size = 'md',
    variant = 'default',
    sortBy,
    defaultSortBy,
    onSortChange,
    selectionMode = 'none',
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    expandable = false,
    expandedKeys,
    defaultExpandedKeys,
    onExpandChange,
    renderDetail,
    pagination,
    virtualization,
    loading = false,
    emptyState,
    className = '',
    responsive = true,
    ...rest
}: TableProps<T>) {
    const tableId = useId(undefined, 'table')

    // Dev warning: virtualization + pagination are mutually exclusive
    if (import.meta.env.DEV && virtualization && pagination) {
        console.warn(
            'Table: virtualization and pagination are mutually exclusive. Pagination will take priority.'
        )
    }

    // ── Sorting ───────────────────────────────────────────
    const [sortState, setSortState] = useControllable<SortState<T> | null>(
        sortBy ?? undefined,
        defaultSortBy ?? null,
        onSortChange as ((next: SortState<T> | null) => void) | undefined
    )

    const handleSort = useCallback(
        (key: keyof T & string) => {
            const newDirection =
                sortState?.key === key && sortState.direction === 'asc'
                    ? 'desc'
                    : 'asc'
            setSortState({ key, direction: newDirection })
        },
        [sortState, setSortState]
    )

    const sortedData = useMemo(() => {
        if (!sortState || onSortChange) return data
        const { key, direction } = sortState
        return [...data].sort((a, b) => {
            const aVal = a[key]
            const bVal = b[key]
            if (aVal == null && bVal == null) return 0
            if (aVal == null) return 1
            if (bVal == null) return -1
            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return direction === 'asc'
                    ? aVal.localeCompare(bVal)
                    : bVal.localeCompare(aVal)
            }
            if (typeof aVal === 'number' && typeof bVal === 'number') {
                return direction === 'asc' ? aVal - bVal : bVal - aVal
            }
            const aStr = String(aVal)
            const bStr = String(bVal)
            return direction === 'asc'
                ? aStr.localeCompare(bStr)
                : bStr.localeCompare(aStr)
        })
    }, [data, sortState, onSortChange])

    // ── Selection ─────────────────────────────────────────
    const [selected, setSelected] = useControllable<string[]>(
        selectedKeys,
        defaultSelectedKeys ?? [],
        onSelectionChange
    )

    const handleSelect = useCallback(
        (key: string) => {
            if (selectionMode === 'single') {
                setSelected(selected.includes(key) ? [] : [key])
            } else if (selectionMode === 'multiple') {
                setSelected(
                    selected.includes(key)
                        ? selected.filter((k) => k !== key)
                        : [...selected, key]
                )
            }
        },
        [selectionMode, selected, setSelected]
    )

    const handleSelectAll = useCallback(() => {
        const allKeys = sortedData.map((row) => getRowKey(row, rowKeyProp))
        const allSelected = allKeys.every((k) => selected.includes(k))
        setSelected(allSelected ? [] : allKeys)
    }, [sortedData, rowKeyProp, selected, setSelected])

    const allKeys = useMemo(
        () => sortedData.map((row) => getRowKey(row, rowKeyProp)),
        [sortedData, rowKeyProp]
    )
    const allSelected =
        allKeys.length > 0 && allKeys.every((k) => selected.includes(k))
    const someSelected = allKeys.some((k) => selected.includes(k))

    // ── Expansion ─────────────────────────────────────────
    const [expanded, setExpanded] = useControllable<string[]>(
        expandedKeys,
        defaultExpandedKeys ?? [],
        onExpandChange
    )

    const handleToggleExpand = useCallback(
        (key: string) => {
            setExpanded(
                expanded.includes(key)
                    ? expanded.filter((k) => k !== key)
                    : [...expanded, key]
            )
        },
        [expanded, setExpanded]
    )

    // ── Flatten tree rows ─────────────────────────────────
    const flatRows = useMemo(
        () =>
            expandable
                ? flattenRows(sortedData, expanded, rowKeyProp)
                : sortedData.map((row) => ({ row, depth: 0 })),
        [sortedData, expanded, expandable, rowKeyProp]
    )

    // ── Pagination ────────────────────────────────────────
    const hasPagination = Boolean(pagination) && !virtualization
    const paginationPageSize = pagination?.pageSize ?? 10
    const isControlledPagination = pagination?.page !== undefined

    const [currentPage, setCurrentPage] = useControllable<number>(
        pagination?.page,
        pagination?.defaultPage ?? 1,
        pagination?.onPageChange
    )

    const paginatedRows = useMemo(() => {
        if (!hasPagination) return flatRows
        if (isControlledPagination) return flatRows
        const start = (currentPage - 1) * paginationPageSize
        return flatRows.slice(start, start + paginationPageSize)
    }, [
        flatRows,
        hasPagination,
        isControlledPagination,
        currentPage,
        paginationPageSize,
    ])

    const totalRows = pagination?.totalRows ?? flatRows.length

    const handlePageSizeChange = useCallback(
        (newSize: number) => {
            pagination?.onPageSizeChange?.(newSize)
            setCurrentPage(1)
        },
        [pagination, setCurrentPage]
    )

    // ── Virtualization ────────────────────────────────────
    const useVirtual = Boolean(virtualization) && !pagination
    const displayRows = hasPagination ? paginatedRows : flatRows

    const { virtualItems, totalHeight, containerRef } = useVirtualizer(
        useVirtual ? displayRows.length : 0,
        virtualization ?? { rowHeight: 40, containerHeight: 400 }
    )

    // ── Determine interactive mode for role ───────────────
    const isInteractive =
        selectionMode !== 'none' || columns.some((c) => c.sortable)

    const hasDetailPanel = Boolean(renderDetail)

    // ── Responsive breakpoints ────────────────────────────
    // Always call hooks unconditionally (rules of hooks)
    const isMobileQuery = useMediaQuery('(max-width: 767px)')
    const isTabletQuery = useMediaQuery(
        '(min-width: 768px) and (max-width: 1023px)'
    )

    // Apply responsive behavior only if enabled
    const isMobile = responsive && isMobileQuery
    const isTablet = responsive && isTabletQuery

    const effectiveSize: TableSize = responsive
        ? isMobile
            ? 'sm'
            : isTablet
              ? 'md'
              : 'lg'
        : size

    // ── Table classes ─────────────────────────────────────
    const wrapperClasses = [
        useVirtual
            ? 'overflow-hidden rounded-lg border border-border'
            : 'overflow-hidden rounded-lg border-0 sm:border sm:border-border',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const baseTableClasses = 'w-full border-collapse'
    const tableVariantClass = variant === 'striped' ? 'divide-y' : ''
    const responsiveTableClasses = 'min-w-[300px] sm:min-w-full'
    const tableClasses = [
        baseTableClasses,
        tableVariantClass,
        responsiveTableClasses,
    ]
        .filter(Boolean)
        .join(' ')

    // ── Loading overlay ───────────────────────────────────
    const loadingOverlay = loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/80">
            <svg
                className="h-6 w-6 animate-spin text-primary"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                />
                <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
            </svg>
            <span className="sr-only">Loading</span>
        </div>
    )

    // ── Empty state ───────────────────────────────────────
    const totalCols =
        columns.length +
        (selectionMode === 'multiple' ? 1 : 0) +
        (expandable || hasDetailPanel ? 1 : 0)

    const emptyRow =
        displayRows.length === 0 && !loading ? (
            <tr>
                <td
                    colSpan={totalCols}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                    {emptyState ?? 'No data available'}
                </td>
            </tr>
        ) : null

    // ── Render rows ───────────────────────────────────────
    const rowHeight = virtualization?.rowHeight ?? 40

    const renderRows = () => {
        if (useVirtual && virtualItems.length > 0) {
            const firstItem = virtualItems[0]
            const lastItem = virtualItems[virtualItems.length - 1]
            const topSpacerHeight = firstItem.offsetTop
            const bottomSpacerHeight = Math.max(
                0,
                totalHeight - (lastItem.offsetTop + rowHeight)
            )

            return (
                <>
                    {topSpacerHeight > 0 && (
                        <tr aria-hidden="true">
                            <td
                                colSpan={totalCols}
                                style={{
                                    height: topSpacerHeight,
                                    padding: 0,
                                    border: 'none',
                                }}
                            />
                        </tr>
                    )}
                    {virtualItems.map((vItem) => {
                        const { row, depth } = displayRows[vItem.index]
                        const key = getRowKey(row, rowKeyProp)
                        return (
                            <TableRow
                                key={key}
                                row={row}
                                rowKey={key}
                                columns={columns}
                                index={vItem.index}
                                size={effectiveSize}
                                variant={variant}
                                selectionMode={selectionMode}
                                isSelected={selected.includes(key)}
                                onSelect={handleSelect}
                                expandable={expandable}
                                isExpanded={expanded.includes(key)}
                                onToggleExpand={handleToggleExpand}
                                renderDetail={renderDetail}
                                hasDetailPanel={hasDetailPanel}
                                depth={depth}
                                style={{ height: rowHeight }}
                                cardOnMobile={true}
                            />
                        )
                    })}
                    {bottomSpacerHeight > 0 && (
                        <tr aria-hidden="true">
                            <td
                                colSpan={totalCols}
                                style={{
                                    height: bottomSpacerHeight,
                                    padding: 0,
                                    border: 'none',
                                }}
                            />
                        </tr>
                    )}
                </>
            )
        }

        return displayRows.map(({ row, depth }, index) => {
            const key = getRowKey(row, rowKeyProp)
            return (
                <TableRow
                    key={key}
                    row={row}
                    rowKey={key}
                    columns={columns}
                    index={index}
                    size={effectiveSize}
                    variant={variant}
                    selectionMode={selectionMode}
                    isSelected={selected.includes(key)}
                    onSelect={handleSelect}
                    expandable={expandable}
                    isExpanded={expanded.includes(key)}
                    onToggleExpand={handleToggleExpand}
                    renderDetail={renderDetail}
                    hasDetailPanel={hasDetailPanel}
                    depth={depth}
                    cardOnMobile={true}
                />
            )
        })
    }

    // ── Table body wrapper ─────────────────────────────────
    const tableBody = useVirtual ? (
        <div
            ref={containerRef}
            style={{
                height: virtualization?.containerHeight ?? 400,
                overflow: 'auto',
            }}
        >
            <table
                id={tableId}
                className={`${tableClasses} table-fixed`}
                role={isInteractive ? 'grid' : undefined}
                aria-busy={loading || undefined}
                aria-rowcount={displayRows.length}
                {...rest}
            >
                <TableHead
                    columns={columns}
                    size={effectiveSize}
                    sortState={sortState}
                    onSort={handleSort}
                    selectionMode={selectionMode}
                    allSelected={allSelected}
                    someSelected={someSelected}
                    onSelectAll={handleSelectAll}
                    expandable={expandable}
                    hasDetailPanel={hasDetailPanel}
                    mobileHidden={true}
                    sticky
                />
                <tbody>
                    {renderRows()}
                    {emptyRow}
                </tbody>
            </table>
        </div>
    ) : (
        <table
            id={tableId}
            className={tableClasses}
            role={isInteractive ? 'grid' : undefined}
            aria-busy={loading || undefined}
            {...rest}
        >
            <TableHead
                columns={columns}
                size={effectiveSize}
                sortState={sortState}
                onSort={handleSort}
                selectionMode={selectionMode}
                allSelected={allSelected}
                someSelected={someSelected}
                onSelectAll={handleSelectAll}
                expandable={expandable}
                hasDetailPanel={hasDetailPanel}
            />
            <tbody>
                {renderRows()}
                {emptyRow}
            </tbody>
        </table>
    )

    return (
        <div className={wrapperClasses}>
            <div className="relative overflow-x-auto overflow-y-visible">
                {loadingOverlay}
                {tableBody}
            </div>
            {hasPagination && (
                <TablePagination
                    currentPage={currentPage}
                    pageSize={paginationPageSize}
                    totalRows={totalRows}
                    pageSizeOptions={pagination?.pageSizeOptions}
                    size={effectiveSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={
                        pagination?.onPageSizeChange
                            ? handlePageSizeChange
                            : undefined
                    }
                />
            )}
        </div>
    )
}
