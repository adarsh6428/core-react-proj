import type { ReactNode } from 'react'
import { useCallback } from 'react'

import { useControllable } from '@/hooks/use-controllable'
import { useId } from '@/hooks/use-id'

export interface AccordionItem {
    value: string
    trigger: ReactNode
    content: ReactNode
    disabled?: boolean
}

export interface AccordionProps {
    items?: AccordionItem[]
    children?: ReactNode
    /** 'single' allows one open at a time, 'multiple' allows many */
    type?: 'single' | 'multiple'
    value?: string | string[]
    defaultValue?: string | string[]
    onChange?: (value: string | string[]) => void
}

export interface AccordionSectionProps {
    value: string
    children: ReactNode
    disabled?: boolean
}

export interface AccordionTriggerProps {
    children: ReactNode
    disabled?: boolean
    isOpen?: boolean
    onClick?: () => void
    onKeyDown?: (event: React.KeyboardEvent) => void
}

export interface AccordionContentProps {
    children: ReactNode
    isOpen?: boolean
}

export function Accordion({
    items,
    children,
    type = 'single',
    value,
    defaultValue,
    onChange,
}: AccordionProps) {
    const resolvedDefault = defaultValue ?? (type === 'multiple' ? [] : '')

    const [current, setCurrent] = useControllable(
        value,
        resolvedDefault,
        onChange
    )

    const toggle = useCallback(
        (itemValue: string) => {
            if (type === 'multiple') {
                const currentArray = Array.isArray(current) ? current : []
                const newValue = currentArray.includes(itemValue)
                    ? currentArray.filter((v) => v !== itemValue)
                    : [...currentArray, itemValue]
                setCurrent(newValue)
            } else {
                setCurrent(current === itemValue ? '' : itemValue)
            }
        },
        [current, type, setCurrent]
    )

    const isOpen = useCallback(
        (itemValue: string): boolean => {
            if (type === 'multiple') {
                return Array.isArray(current) && current.includes(itemValue)
            }
            return current === itemValue
        },
        [current, type]
    )

    // If children are provided, use them instead of items
    if (children) {
        return (
            <div className="divide-y divide-border rounded-md border border-border">
                {children}
            </div>
        )
    }

    function handleKeyDown(event: React.KeyboardEvent, index: number) {
        if (!items) return

        const triggers = items
            .map((item, i) => ({ index: i, disabled: item.disabled }))
            .filter((t) => !t.disabled)

        const currentTriggerPos = triggers.findIndex((t) => t.index === index)

        let targetIndex: number | null = null

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault()
                targetIndex =
                    triggers[
                        currentTriggerPos < triggers.length - 1
                            ? currentTriggerPos + 1
                            : 0
                    ].index
                break
            case 'ArrowUp':
                event.preventDefault()
                targetIndex =
                    triggers[
                        currentTriggerPos > 0
                            ? currentTriggerPos - 1
                            : triggers.length - 1
                    ].index
                break
            case 'Home':
                event.preventDefault()
                targetIndex = triggers[0].index
                break
            case 'End':
                event.preventDefault()
                targetIndex = triggers[triggers.length - 1].index
                break
        }

        if (targetIndex !== null) {
            const btn = document.getElementById(
                `accordion-trigger-${targetIndex}`
            )
            btn?.focus()
        }
    }

    return (
        <div className="divide-y divide-border rounded-md border border-border">
            {items?.map((item, index) => (
                <AccordionPanel
                    key={item.value}
                    item={item}
                    index={index}
                    open={isOpen(item.value)}
                    onToggle={() => toggle(item.value)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                />
            ))}
        </div>
    )
}

function AccordionPanel({
    item,
    index,
    open,
    onToggle,
    onKeyDown,
}: {
    item: AccordionItem
    index: number
    open: boolean
    onToggle: () => void
    onKeyDown: (event: React.KeyboardEvent) => void
}) {
    const panelId = useId(undefined, `accordion-panel-${index}`)
    const triggerId = `accordion-trigger-${index}`

    return (
        <div>
            <h3>
                <button
                    type="button"
                    id={triggerId}
                    aria-expanded={open}
                    aria-controls={panelId}
                    disabled={item.disabled}
                    className={[
                        'flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-foreground transition-colors',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                        item.disabled
                            ? 'cursor-not-allowed text-disabled'
                            : 'hover:bg-foreground/5',
                    ].join(' ')}
                    onClick={onToggle}
                    onKeyDown={onKeyDown}
                >
                    <span>{item.trigger}</span>
                    <svg
                        className={[
                            'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-normal',
                            'motion-safe:transition-transform',
                            open ? 'rotate-180' : '',
                        ].join(' ')}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>
            </h3>
            <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className={[
                    'grid transition-[grid-template-rows] duration-normal motion-safe:transition-[grid-template-rows]',
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                ].join(' ')}
            >
                <div className="overflow-hidden">
                    <div className="px-4 pb-3 pt-0 text-sm text-muted-foreground">
                        {item.content}
                    </div>
                </div>
            </div>
        </div>
    )
}

// New flexible components for custom accordion content
export function AccordionSection({ children }: { children: ReactNode }) {
    return (
        <div className="divide-y divide-border border-b border-t first:border-t-0">
            {children}
        </div>
    )
}

export function AccordionTrigger({
    children,
    disabled = false,
    isOpen = false,
    onClick,
    onKeyDown,
}: AccordionTriggerProps) {
    return (
        <h3>
            <button
                type="button"
                disabled={disabled}
                className={[
                    'flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-foreground transition-colors',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    disabled
                        ? 'cursor-not-allowed text-disabled'
                        : 'hover:bg-foreground/5',
                ].join(' ')}
                onClick={onClick}
                onKeyDown={onKeyDown}
                aria-expanded={isOpen}
            >
                {children}
                <svg
                    className={[
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-normal',
                        'motion-safe:transition-transform',
                        isOpen ? 'rotate-180' : '',
                    ].join(' ')}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>
        </h3>
    )
}

export function AccordionContent({
    children,
    isOpen = false,
}: AccordionContentProps) {
    return (
        <div
            role="region"
            className={[
                'grid transition-[grid-template-rows] duration-normal motion-safe:transition-[grid-template-rows]',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            ].join(' ')}
        >
            <div className="overflow-hidden">
                <div className="px-4 pb-3 pt-0 text-sm text-muted-foreground">
                    {children}
                </div>
            </div>
        </div>
    )
}
