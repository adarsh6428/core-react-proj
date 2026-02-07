import {
    cloneElement,
    isValidElement,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import type { ReactElement } from 'react'
import { createPortal } from 'react-dom'

import { useClickOutside } from '@/hooks/use-click-outside'
import { useFloating } from '@/hooks/use-floating'
import type { Placement } from '@/hooks/use-floating'
import { useId } from '@/hooks/use-id'

export interface MenuItemConfig {
    type?: 'item' | 'separator'
    label?: string
    onSelect?: () => void
    variant?: 'default' | 'danger'
    disabled?: boolean
}

export interface MenuProps {
    trigger: ReactElement
    items: MenuItemConfig[]
    placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
    size?: 'sm' | 'md' | 'lg'
}

const sizeClasses: Record<string, string> = {
    sm: 'text-xs py-1',
    md: 'text-sm py-1.5',
    lg: 'text-base py-2',
}

const itemSizeClasses: Record<string, string> = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
}

export function Menu({
    trigger,
    items,
    placement = 'bottom-start',
    size = 'md',
}: MenuProps) {
    const [open, setOpen] = useState(false)
    const triggerRef = useRef<HTMLElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const menuId = useId(undefined, 'menu')
    const [activeIndex, setActiveIndex] = useState(-1)

    const { x, y, update } = useFloating(triggerRef, contentRef, {
        placement: placement as Placement,
        offset: 4,
        flip: true,
    })

    // Get actionable (non-separator, non-disabled) item indices
    const actionableIndices = useMemo(
        () =>
            items.reduce<number[]>((acc, item, i) => {
                if (item.type !== 'separator' && !item.disabled) acc.push(i)
                return acc
            }, []),
        [items]
    )

    const close = useCallback(() => {
        setOpen(false)
        setActiveIndex(-1)
    }, [])

    useClickOutside(contentRef, close, open)

    // Position the menu before paint to prevent flash at (0,0)
    useLayoutEffect(() => {
        if (!open) return
        update()
    }, [open, update])

    // Close menu when the page scrolls (but not when scrolling within the menu)
    useEffect(() => {
        if (!open) return
        function handleScroll(e: Event) {
            if (contentRef.current?.contains(e.target as Node)) return
            close()
        }
        window.addEventListener('scroll', handleScroll, true)
        return () => window.removeEventListener('scroll', handleScroll, true)
    }, [open, close])

    const toggle = useCallback(() => {
        setOpen((prev) => {
            if (!prev) setActiveIndex(-1)
            return !prev
        })
    }, [])

    // Focus the menu container when opened so keyboard events work
    useEffect(() => {
        if (open && contentRef.current) {
            contentRef.current.focus()
            // Focus first actionable item
            if (actionableIndices.length > 0) {
                setActiveIndex(actionableIndices[0])
            }
            update()
        }
    }, [open, actionableIndices, update])

    // Restore focus to trigger on close
    useEffect(() => {
        if (!open && triggerRef.current) {
            // Only restore if the menu had focus
            const active = document.activeElement
            if (
                active === contentRef.current ||
                contentRef.current?.contains(active)
            ) {
                triggerRef.current.focus()
            }
        }
    }, [open])

    function handleKeyDown(event: React.KeyboardEvent) {
        if (!open) return

        switch (event.key) {
            case 'ArrowDown': {
                event.preventDefault()
                const currentPos = actionableIndices.indexOf(activeIndex)
                const next =
                    currentPos < actionableIndices.length - 1
                        ? actionableIndices[currentPos + 1]
                        : actionableIndices[0]
                setActiveIndex(next)
                break
            }
            case 'ArrowUp': {
                event.preventDefault()
                const currentPos = actionableIndices.indexOf(activeIndex)
                const prev =
                    currentPos > 0
                        ? actionableIndices[currentPos - 1]
                        : actionableIndices[actionableIndices.length - 1]
                setActiveIndex(prev)
                break
            }
            case 'Home':
                event.preventDefault()
                if (actionableIndices.length > 0) {
                    setActiveIndex(actionableIndices[0])
                }
                break
            case 'End':
                event.preventDefault()
                if (actionableIndices.length > 0) {
                    setActiveIndex(
                        actionableIndices[actionableIndices.length - 1]
                    )
                }
                break
            case 'Enter':
            case ' ': {
                event.preventDefault()
                const item = items[activeIndex]
                if (item && item.type !== 'separator' && !item.disabled) {
                    item.onSelect?.()
                    close()
                }
                break
            }
            case 'Escape':
                event.preventDefault()
                close()
                triggerRef.current?.focus()
                break
        }
    }

    function handleItemClick(item: MenuItemConfig) {
        if (item.disabled) return
        item.onSelect?.()
        close()
        triggerRef.current?.focus()
    }

    if (!isValidElement(trigger)) return null

    /* eslint-disable react-hooks/refs -- cloneElement attaches ref, doesn't read .current during render */
    const triggerElement = cloneElement(
        trigger as ReactElement<Record<string, unknown>>,
        {
            ref: triggerRef,
            onClick: toggle,
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            'aria-controls': open ? menuId : undefined,
        }
    )
    /* eslint-enable react-hooks/refs */

    return (
        <>
            {triggerElement}
            {open &&
                createPortal(
                    <div
                        ref={contentRef}
                        id={menuId}
                        role="menu"
                        tabIndex={-1}
                        className={[
                            'fixed z-50 min-w-[8rem] rounded-md border border-border bg-background shadow-lg outline-none',
                            sizeClasses[size],
                        ].join(' ')}
                        style={{ left: x, top: y }}
                        onKeyDown={handleKeyDown}
                    >
                        {items.map((item, index) => {
                            if (item.type === 'separator') {
                                return (
                                    <div
                                        key={index}
                                        role="separator"
                                        className="my-1 h-px bg-border"
                                    />
                                )
                            }

                            const isActive = index === activeIndex
                            const isDanger = item.variant === 'danger'

                            return (
                                <div
                                    key={index}
                                    role="menuitem"
                                    tabIndex={-1}
                                    aria-disabled={item.disabled || undefined}
                                    id={`${menuId}-item-${index}`}
                                    className={[
                                        'cursor-default select-none rounded-sm outline-none',
                                        itemSizeClasses[size],
                                        item.disabled
                                            ? 'text-disabled pointer-events-none'
                                            : isDanger
                                              ? 'text-error'
                                              : 'text-foreground',
                                        isActive && !item.disabled
                                            ? 'bg-foreground/5'
                                            : '',
                                        !item.disabled
                                            ? 'hover:bg-foreground/5'
                                            : '',
                                    ]
                                        .filter(Boolean)
                                        .join(' ')}
                                    onClick={() => handleItemClick(item)}
                                    onKeyDown={(e) => {
                                        if (
                                            e.key === 'Enter' ||
                                            e.key === ' '
                                        ) {
                                            e.preventDefault()
                                            handleItemClick(item)
                                        }
                                    }}
                                    onMouseEnter={() => {
                                        if (!item.disabled)
                                            setActiveIndex(index)
                                    }}
                                >
                                    {item.label}
                                </div>
                            )
                        })}
                    </div>,
                    document.body
                )}
        </>
    )
}
