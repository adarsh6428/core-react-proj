import { useCallback, useEffect, useRef, useState } from 'react'

export interface VirtualizationConfig {
    rowHeight: number
    containerHeight: number
    overscan?: number
}

interface VirtualItem {
    index: number
    offsetTop: number
}

interface UseVirtualizerReturn {
    virtualItems: VirtualItem[]
    totalHeight: number
    containerRef: React.RefObject<HTMLDivElement | null>
}

export function useVirtualizer(
    totalCount: number,
    config: VirtualizationConfig
): UseVirtualizerReturn {
    const { rowHeight, containerHeight, overscan = 5 } = config
    const containerRef = useRef<HTMLDivElement>(null)
    const rafRef = useRef<number>(0)

    const [scrollTop, setScrollTop] = useState(0)

    const totalHeight = totalCount * rowHeight

    useEffect(() => {
        const container = containerRef.current
        if (!container) return

        function handleScroll() {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current)
            }
            rafRef.current = requestAnimationFrame(() => {
                if (containerRef.current) {
                    setScrollTop(containerRef.current.scrollTop)
                }
            })
        }

        container.addEventListener('scroll', handleScroll, { passive: true })
        return () => {
            container.removeEventListener('scroll', handleScroll)
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current)
            }
        }
    }, [])

    const getVirtualItems = useCallback((): VirtualItem[] => {
        const startIndex = Math.max(
            0,
            Math.floor(scrollTop / rowHeight) - overscan
        )
        const visibleCount = Math.ceil(containerHeight / rowHeight)
        const endIndex = Math.min(
            totalCount - 1,
            startIndex + visibleCount + overscan * 2
        )

        const items: VirtualItem[] = []
        for (let i = startIndex; i <= endIndex; i++) {
            items.push({
                index: i,
                offsetTop: i * rowHeight,
            })
        }
        return items
    }, [scrollTop, rowHeight, containerHeight, overscan, totalCount])

    return {
        virtualItems: getVirtualItems(),
        totalHeight,
        containerRef,
    }
}
