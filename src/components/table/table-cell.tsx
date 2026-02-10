import { memo, type ReactNode } from 'react'

export interface TableCellProps {
    children: ReactNode
    align?: 'left' | 'center' | 'right'
    className?: string
}

const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
} as const

export const TableCell = memo(function TableCell({
    children,
    align = 'left',
    className = '',
}: TableCellProps) {
    const classes = [
        'px-4 py-3 text-sm text-foreground',
        alignClasses[align],
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return <td className={classes}>{children}</td>
})
