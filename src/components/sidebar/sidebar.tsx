import { useCallback } from 'react'
import type { ReactNode } from 'react'

import { useControllable } from '@/hooks/use-controllable'

export interface SidebarItem {
    id: string
    label: string
    icon?: ReactNode
    href?: string
    onClick?: () => void
    disabled?: boolean
    badge?: ReactNode
}

export interface SidebarSection {
    id: string
    title?: string
    items: SidebarItem[]
}

export interface SidebarProps {
    sections: SidebarSection[]
    /** Currently active item id */
    activeId?: string
    /** Callback when an item is selected */
    onSelect?: (id: string) => void
    /** Controlled collapsed state (icon-only mode) */
    collapsed?: boolean
    /** Default collapsed state */
    defaultCollapsed?: boolean
    /** Callback when collapsed state changes */
    onCollapsedChange?: (collapsed: boolean) => void
    /** Show collapse toggle button */
    collapsible?: boolean
    /** Completely hide the sidebar off-screen */
    hidden?: boolean
    /** Header content (logo, title, etc.) */
    header?: ReactNode
    /** Footer content */
    footer?: ReactNode
    /** Width when expanded */
    width?: 'sm' | 'md' | 'lg'
    className?: string
}

const widthClasses = {
    sm: 'w-56',
    md: 'w-64',
    lg: 'w-72',
} as const

const collapsedWidth = 'w-16'

function ChevronLeftIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M15 18l-6-6 6-6" />
        </svg>
    )
}

function ChevronRightIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M9 18l6-6-6-6" />
        </svg>
    )
}

export function Sidebar({
    sections,
    activeId,
    onSelect,
    collapsed,
    defaultCollapsed = false,
    onCollapsedChange,
    collapsible = true,
    hidden = false,
    header,
    footer,
    width = 'md',
    className = '',
}: SidebarProps) {
    const [isCollapsed, setIsCollapsed] = useControllable(
        collapsed,
        defaultCollapsed,
        onCollapsedChange
    )

    const handleItemClick = useCallback(
        (item: SidebarItem) => {
            if (item.disabled) return
            item.onClick?.()
            onSelect?.(item.id)
        },
        [onSelect]
    )

    const toggleCollapse = useCallback(() => {
        setIsCollapsed(!isCollapsed)
    }, [isCollapsed, setIsCollapsed])

    const sidebarClasses = [
        'flex flex-col h-full bg-surface border-r border-border transition-all duration-normal',
        hidden
            ? '-ml-64 w-0 overflow-hidden opacity-0'
            : isCollapsed
              ? collapsedWidth
              : widthClasses[width],
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <aside className={sidebarClasses} aria-label="Sidebar navigation">
            {/* Header */}
            {header && (
                <div
                    className={[
                        'flex items-center border-b border-border px-3 py-4',
                        isCollapsed ? 'justify-center' : '',
                    ].join(' ')}
                >
                    {header}
                </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-2">
                {sections.map((section, sectionIndex) => (
                    <div
                        key={section.id}
                        className={sectionIndex > 0 ? 'mt-4' : ''}
                    >
                        {/* Section title */}
                        {section.title && !isCollapsed && (
                            <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {section.title}
                            </div>
                        )}

                        {/* Section items */}
                        <ul className="space-y-1 px-2">
                            {section.items.map((item) => {
                                const isActive = activeId === item.id
                                const Component = item.href ? 'a' : 'button'

                                const itemClasses = [
                                    'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                    'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                                    isActive
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-foreground hover:bg-foreground/5',
                                    item.disabled
                                        ? 'cursor-not-allowed opacity-50'
                                        : 'cursor-pointer',
                                    isCollapsed ? 'justify-center px-2' : '',
                                ].join(' ')

                                return (
                                    <li key={item.id}>
                                        <Component
                                            href={item.href}
                                            onClick={() =>
                                                handleItemClick(item)
                                            }
                                            className={itemClasses}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                            aria-disabled={
                                                item.disabled || undefined
                                            }
                                            title={
                                                isCollapsed
                                                    ? item.label
                                                    : undefined
                                            }
                                        >
                                            {item.icon && (
                                                <span className="flex h-5 w-5 shrink-0 items-center justify-center [&>svg]:h-5 [&>svg]:w-5">
                                                    {item.icon}
                                                </span>
                                            )}
                                            {!isCollapsed && (
                                                <>
                                                    <span className="flex-1 truncate text-left">
                                                        {item.label}
                                                    </span>
                                                    {item.badge && (
                                                        <span className="ml-auto">
                                                            {item.badge}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </Component>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            {footer && (
                <div
                    className={[
                        'border-t border-border px-3 py-3',
                        isCollapsed ? 'flex justify-center' : '',
                    ].join(' ')}
                >
                    {footer}
                </div>
            )}

            {/* Collapse toggle */}
            {collapsible && (
                <div className="border-t border-border px-2 py-2">
                    <button
                        type="button"
                        onClick={toggleCollapse}
                        className={[
                            'flex w-full items-center justify-center rounded-md p-2 text-muted-foreground transition-colors',
                            'hover:bg-foreground/5 hover:text-foreground',
                            'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                        ].join(' ')}
                        aria-label={
                            isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
                        }
                        aria-expanded={!isCollapsed}
                    >
                        {isCollapsed ? (
                            <ChevronRightIcon className="h-5 w-5" />
                        ) : (
                            <ChevronLeftIcon className="h-5 w-5" />
                        )}
                    </button>
                </div>
            )}
        </aside>
    )
}
