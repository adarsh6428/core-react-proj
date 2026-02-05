import { useCallback, useRef } from 'react'
import type { ReactNode } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export interface TabItem {
    value: string
    label: ReactNode
    content: ReactNode
    disabled?: boolean
}

export interface TabsProps {
    items: TabItem[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    /** Manual: click to activate. Automatic: focus activates */
    activationMode?: 'manual' | 'automatic'
    orientation?: 'horizontal' | 'vertical'
    /** Keep inactive panels in DOM */
    keepMounted?: boolean
    className?: string
}

export function Tabs({
    items,
    value,
    defaultValue,
    onChange,
    activationMode = 'automatic',
    orientation = 'horizontal',
    keepMounted = false,
    className = '',
}: TabsProps) {
    const baseId = useId(undefined, 'tabs')
    const tabsRef = useRef<(HTMLButtonElement | null)[]>([])

    // Default to first non-disabled tab if no default provided
    const resolvedDefault =
        defaultValue ?? items.find((item) => !item.disabled)?.value ?? ''

    const [activeTab, setActiveTab] = useControllable(
        value,
        resolvedDefault,
        onChange,
    )

    const getTabId = (itemValue: string) => `${baseId}-tab-${itemValue}`
    const getPanelId = (itemValue: string) => `${baseId}-panel-${itemValue}`

    const enabledItems = items
        .map((item, index) => ({ ...item, index }))
        .filter((item) => !item.disabled)

    const focusTab = useCallback(
        (index: number) => {
            const tab = tabsRef.current[index]
            if (tab) {
                tab.focus()
                if (activationMode === 'automatic') {
                    setActiveTab(items[index].value)
                }
            }
        },
        [activationMode, items, setActiveTab],
    )

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent, currentIndex: number) => {
            const currentEnabledIndex = enabledItems.findIndex(
                (item) => item.index === currentIndex,
            )

            let targetIndex: number | null = null

            const isHorizontal = orientation === 'horizontal'
            const prevKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp'
            const nextKey = isHorizontal ? 'ArrowRight' : 'ArrowDown'

            switch (event.key) {
                case nextKey:
                    event.preventDefault()
                    targetIndex =
                        enabledItems[
                            currentEnabledIndex < enabledItems.length - 1
                                ? currentEnabledIndex + 1
                                : 0
                        ].index
                    break
                case prevKey:
                    event.preventDefault()
                    targetIndex =
                        enabledItems[
                            currentEnabledIndex > 0
                                ? currentEnabledIndex - 1
                                : enabledItems.length - 1
                        ].index
                    break
                case 'Home':
                    event.preventDefault()
                    targetIndex = enabledItems[0].index
                    break
                case 'End':
                    event.preventDefault()
                    targetIndex = enabledItems[enabledItems.length - 1].index
                    break
            }

            if (targetIndex !== null) {
                focusTab(targetIndex)
            }
        },
        [enabledItems, focusTab, orientation],
    )

    const handleTabClick = useCallback(
        (itemValue: string) => {
            setActiveTab(itemValue)
        },
        [setActiveTab],
    )

    const isHorizontal = orientation === 'horizontal'

    const tabListClasses = [
        'flex',
        isHorizontal
            ? 'flex-row border-b border-border'
            : 'flex-col border-r border-border',
    ].join(' ')

    const containerClasses = [
        'flex',
        isHorizontal ? 'flex-col' : 'flex-row',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={containerClasses}>
            <div
                role="tablist"
                aria-orientation={orientation}
                className={tabListClasses}
            >
                {items.map((item, index) => {
                    const isSelected = activeTab === item.value
                    const tabId = getTabId(item.value)
                    const panelId = getPanelId(item.value)

                    const tabClasses = [
                        'relative px-4 py-2 text-sm font-medium transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
                        isSelected
                            ? 'text-foreground'
                            : 'text-muted-foreground hover:text-foreground',
                        item.disabled
                            ? 'cursor-not-allowed text-disabled'
                            : 'cursor-pointer',
                        // Active indicator
                        isSelected && isHorizontal
                            ? 'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary'
                            : '',
                        isSelected && !isHorizontal
                            ? 'after:absolute after:top-0 after:bottom-0 after:right-0 after:w-0.5 after:bg-primary'
                            : '',
                    ].join(' ')

                    return (
                        <button
                            key={item.value}
                            ref={(el) => {
                                tabsRef.current[index] = el
                            }}
                            type="button"
                            role="tab"
                            id={tabId}
                            aria-selected={isSelected}
                            aria-controls={panelId}
                            aria-disabled={item.disabled || undefined}
                            tabIndex={isSelected ? 0 : -1}
                            disabled={item.disabled}
                            className={tabClasses}
                            onClick={() => handleTabClick(item.value)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                        >
                            {item.label}
                        </button>
                    )
                })}
            </div>

            {items.map((item) => {
                const isSelected = activeTab === item.value
                const tabId = getTabId(item.value)
                const panelId = getPanelId(item.value)

                // Don't render if not selected and not keepMounted
                if (!isSelected && !keepMounted) {
                    return null
                }

                return (
                    <div
                        key={item.value}
                        id={panelId}
                        role="tabpanel"
                        aria-labelledby={tabId}
                        tabIndex={0}
                        hidden={!isSelected}
                        className={[
                            'p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                            !isSelected ? 'hidden' : '',
                        ].join(' ')}
                    >
                        {item.content}
                    </div>
                )
            })}
        </div>
    )
}
