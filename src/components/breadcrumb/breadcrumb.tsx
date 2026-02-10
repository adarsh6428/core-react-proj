import {
    type ReactNode,
    type HTMLAttributes,
    useCallback,
    useState,
} from 'react'

// ── Public types ──────────────────────────────────────────────

export const BREADCRUMB_SIZES = ['sm', 'md', 'lg'] as const
export type BreadcrumbSize = (typeof BREADCRUMB_SIZES)[number]

export interface BreadcrumbItem {
    /** Display label */
    label: ReactNode
    /** Link href — if provided, renders as <a>. If omitted, renders as <span> (current page) */
    href?: string
    /** Icon before the label */
    icon?: ReactNode
    /** Disable this breadcrumb link */
    disabled?: boolean
}

export interface BreadcrumbProps extends Omit<
    HTMLAttributes<HTMLElement>,
    'children'
> {
    /** Breadcrumb items from root to current page */
    items: BreadcrumbItem[]
    /** Custom separator between items */
    separator?: ReactNode
    /** Max visible items before collapsing. Items in the middle are collapsed. */
    maxItems?: number
    /** Number of items to show before the collapse button (default: 1) */
    itemsBeforeCollapse?: number
    /** Number of items to show after the collapse button (default: 1) */
    itemsAfterCollapse?: number
    size?: BreadcrumbSize
    className?: string
}

// ── Size maps ─────────────────────────────────────────────────

const sizeClasses = {
    sm: {
        text: 'text-xs',
        icon: 'h-3.5 w-3.5',
        gap: 'gap-1',
        separator: 'text-xs mx-1.5',
        expandButton: 'h-5 w-5 text-xs',
    },
    md: {
        text: 'text-sm',
        icon: 'h-4 w-4',
        gap: 'gap-1.5',
        separator: 'text-sm mx-2',
        expandButton: 'h-6 w-6 text-sm',
    },
    lg: {
        text: 'text-base',
        icon: 'h-5 w-5',
        gap: 'gap-2',
        separator: 'text-base mx-2.5',
        expandButton: 'h-7 w-7 text-base',
    },
} as const

// ── Default separator icon ────────────────────────────────────

function DefaultSeparator({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <path d="M9 18l6-6-6-6" />
        </svg>
    )
}

// ── Expand (ellipsis) button ──────────────────────────────────

function ExpandButton({
    onClick,
    sizes,
}: {
    onClick: () => void
    sizes: (typeof sizeClasses)[BreadcrumbSize]
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={[
                'inline-flex items-center justify-center rounded',
                'text-muted-foreground transition-colors duration-fast',
                'hover:bg-foreground/10 hover:text-foreground',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                sizes.expandButton,
            ].join(' ')}
            aria-label="Show more breadcrumbs"
        >
            <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
                <circle cx="6" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="18" cy="12" r="2" />
            </svg>
        </button>
    )
}

// ── Component ─────────────────────────────────────────────────

export function Breadcrumb({
    items,
    separator,
    maxItems,
    itemsBeforeCollapse = 1,
    itemsAfterCollapse = 1,
    size = 'md',
    className = '',
    ...rest
}: BreadcrumbProps) {
    const [expanded, setExpanded] = useState(false)
    const sizes = sizeClasses[size]

    const handleExpand = useCallback(() => {
        setExpanded(true)
    }, [])

    // Determine which items to show
    const shouldCollapse =
        !expanded &&
        maxItems !== undefined &&
        items.length > maxItems &&
        maxItems > 1

    let visibleItems: (BreadcrumbItem | 'expand')[]

    if (shouldCollapse) {
        const before = items.slice(0, itemsBeforeCollapse)
        const after = items.slice(items.length - itemsAfterCollapse)
        visibleItems = [...before, 'expand' as const, ...after]
    } else {
        visibleItems = items
    }

    const containerClasses = [
        'flex items-center flex-wrap',
        sizes.gap,
        className,
    ]
        .filter(Boolean)
        .join(' ')

    const renderSeparator = (key: string) => {
        if (separator) {
            return (
                <li
                    key={key}
                    className={[
                        'inline-flex items-center text-muted-foreground select-none',
                        sizes.separator,
                    ].join(' ')}
                    aria-hidden="true"
                >
                    {separator}
                </li>
            )
        }

        return (
            <li
                key={key}
                className={[
                    'inline-flex items-center text-muted-foreground select-none',
                    sizes.separator,
                ].join(' ')}
                aria-hidden="true"
            >
                <DefaultSeparator className="h-3.5 w-3.5" />
            </li>
        )
    }

    const renderItem = (
        item: BreadcrumbItem,
        index: number,
        isLast: boolean
    ) => {
        const content = (
            <>
                {item.icon && (
                    <span className={['shrink-0', sizes.icon].join(' ')}>
                        {item.icon}
                    </span>
                )}
                <span>{item.label}</span>
            </>
        )

        // Last item = current page, render as non-link
        if (isLast) {
            return (
                <li key={`item-${index}`}>
                    <span
                        className={[
                            'inline-flex items-center font-medium text-foreground',
                            sizes.text,
                            sizes.gap,
                        ].join(' ')}
                        aria-current="page"
                    >
                        {content}
                    </span>
                </li>
            )
        }

        // Non-last items with href render as links
        if (item.href && !item.disabled) {
            return (
                <li key={`item-${index}`}>
                    <a
                        href={item.href}
                        className={[
                            'inline-flex items-center text-muted-foreground transition-colors duration-fast',
                            'hover:text-foreground',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded',
                            sizes.text,
                            sizes.gap,
                        ].join(' ')}
                    >
                        {content}
                    </a>
                </li>
            )
        }

        // Disabled or no href
        return (
            <li key={`item-${index}`}>
                <span
                    className={[
                        'inline-flex items-center',
                        sizes.text,
                        sizes.gap,
                        item.disabled
                            ? 'text-disabled cursor-not-allowed'
                            : 'text-muted-foreground',
                    ].join(' ')}
                    aria-disabled={item.disabled || undefined}
                >
                    {content}
                </span>
            </li>
        )
    }

    return (
        <nav aria-label="Breadcrumb" className={className} {...rest}>
            <ol className={containerClasses}>
                {visibleItems.map((item, idx) => {
                    const isLast =
                        item !== 'expand' && idx === visibleItems.length - 1

                    return (
                        <li key={`wrapper-${idx}`} className="contents">
                            {/* Separator before item (not before first) */}
                            {idx > 0 && renderSeparator(`sep-${idx}`)}

                            {/* Expand button or breadcrumb item */}
                            {item === 'expand' ? (
                                <li key="expand">
                                    <ExpandButton
                                        onClick={handleExpand}
                                        sizes={sizes}
                                    />
                                </li>
                            ) : (
                                renderItem(item, idx, isLast)
                            )}
                        </li>
                    )
                })}
            </ol>
        </nav>
    )
}
