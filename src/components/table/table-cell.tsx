import { memo, type ReactNode } from 'react'

export interface TableCellProps {
    children: ReactNode
    align?: 'left' | 'center' | 'right'
    className?: string
    mobileLabel?: ReactNode
}

const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
} as const

const mdAlignClasses = {
    left: 'md:text-left',
    center: 'md:text-center',
    right: 'md:text-right',
} as const

export const TableCell = memo(function TableCell({
    children,
    align = 'left',
    className = '',
    mobileLabel,
}: TableCellProps) {
    const isCardMode = mobileLabel !== undefined

    const classes = [
        'text-sm text-foreground',
        isCardMode
            ? `flex items-start justify-between gap-3 px-0 py-2 sm:py-1.5 sm:table-cell sm:px-4 sm:py-3 ${mdAlignClasses[align]}`
            : `px-4 py-3 ${alignClasses[align]}`,
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <td className={classes}>
            {isCardMode && (
                <span className="shrink-0 w-24 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:hidden">
                    {mobileLabel}
                </span>
            )}
            <span className="flex-1 min-w-0 text-right sm:text-left">
                {children}
            </span>
        </td>
    )
})
