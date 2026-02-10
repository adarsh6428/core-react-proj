import { useMemo } from 'react'

import type { TableSize } from './table'

export interface PaginationConfig {
    pageSize?: number
    pageSizeOptions?: number[]
    page?: number
    defaultPage?: number
    totalRows?: number
    onPageChange?: (page: number) => void
    onPageSizeChange?: (size: number) => void
}

interface TablePaginationProps {
    currentPage: number
    pageSize: number
    totalRows: number
    pageSizeOptions?: number[]
    size: TableSize
    onPageChange: (page: number) => void
    onPageSizeChange?: (size: number) => void
}

function ChevronLeftIcon() {
    return (
        <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
        >
            <path d="M15 18l-6-6 6-6" />
        </svg>
    )
}

function ChevronRightIcon() {
    return (
        <svg
            className="h-4 w-4"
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

const paginationSizeClasses = {
    sm: 'text-xs py-2 px-3',
    md: 'text-sm py-3 px-4',
    lg: 'text-sm py-4 px-4',
} as const

const buttonSizeClasses = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-9 w-9 text-sm',
} as const

/**
 * Generates visible page numbers with ellipsis gaps.
 * e.g. [1, 2, 3, '...', 10] or [1, '...', 4, 5, 6, '...', 10]
 */
function getPageNumbers(
    currentPage: number,
    totalPages: number
): (number | '...')[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    const pages: (number | '...')[] = []

    // Always show first page
    pages.push(1)

    if (currentPage > 3) {
        pages.push('...')
    }

    // Pages around current
    const start = Math.max(2, currentPage - 1)
    const end = Math.min(totalPages - 1, currentPage + 1)

    for (let i = start; i <= end; i++) {
        pages.push(i)
    }

    if (currentPage < totalPages - 2) {
        pages.push('...')
    }

    // Always show last page
    if (totalPages > 1) {
        pages.push(totalPages)
    }

    return pages
}

export function TablePagination({
    currentPage,
    pageSize,
    totalRows,
    pageSizeOptions,
    size,
    onPageChange,
    onPageSizeChange,
}: TablePaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize))

    const isFirstPage = currentPage <= 1
    const isLastPage = currentPage >= totalPages

    const pageNumbers = useMemo(
        () => getPageNumbers(currentPage, totalPages),
        [currentPage, totalPages]
    )

    const navButtonClasses = [
        'inline-flex items-center justify-center rounded-lg',
        'transition-colors duration-fast',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        'text-muted-foreground hover:text-foreground hover:bg-foreground/5',
        buttonSizeClasses[size],
    ].join(' ')

    const pageButtonBase = [
        'inline-flex items-center justify-center rounded-lg',
        'font-medium transition-colors duration-fast',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        buttonSizeClasses[size],
    ].join(' ')

    return (
        <div
            className={[
                'flex items-center justify-between border-t border-border bg-surface',
                paginationSizeClasses[size],
            ].join(' ')}
            role="navigation"
            aria-label="Table pagination"
        >
            {/* Left side: rows per page selector */}
            <div className="flex items-center gap-2">
                {pageSizeOptions &&
                    pageSizeOptions.length > 0 &&
                    onPageSizeChange && (
                        <>
                            <span className="text-muted-foreground">
                                Rows per page:
                            </span>
                            <select
                                value={pageSize}
                                onChange={(e) =>
                                    onPageSizeChange(Number(e.target.value))
                                }
                                className={[
                                    'rounded-lg border border-border bg-surface px-2 py-1 text-foreground',
                                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                                ].join(' ')}
                                aria-label="Rows per page"
                            >
                                {pageSizeOptions.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                        </>
                    )}
            </div>

            {/* Right side: page number buttons */}
            <div className="flex items-center gap-1">
                {/* Previous */}
                <button
                    type="button"
                    className={navButtonClasses}
                    disabled={isFirstPage}
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Previous page"
                >
                    <ChevronLeftIcon />
                </button>

                {/* Page numbers */}
                {pageNumbers.map((page, idx) =>
                    page === '...' ? (
                        <span
                            key={`ellipsis-${idx}`}
                            className={[
                                'inline-flex items-center justify-center text-muted-foreground',
                                buttonSizeClasses[size],
                            ].join(' ')}
                            aria-hidden="true"
                        >
                            ...
                        </span>
                    ) : (
                        <button
                            key={page}
                            type="button"
                            className={[
                                pageButtonBase,
                                page === currentPage
                                    ? 'bg-primary text-background'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5',
                            ].join(' ')}
                            onClick={() => onPageChange(page)}
                            aria-label={`Page ${page}`}
                            aria-current={
                                page === currentPage ? 'page' : undefined
                            }
                        >
                            {page}
                        </button>
                    )
                )}

                {/* Next */}
                <button
                    type="button"
                    className={navButtonClasses}
                    disabled={isLastPage}
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Next page"
                >
                    <ChevronRightIcon />
                </button>
            </div>
        </div>
    )
}
