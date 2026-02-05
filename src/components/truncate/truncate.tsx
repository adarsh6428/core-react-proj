import { useState, useRef, useEffect, type HTMLAttributes, type ReactNode } from 'react'

export const TRUNCATE_POSITIONS = ['start', 'middle', 'end'] as const
export type TruncatePosition = (typeof TRUNCATE_POSITIONS)[number]

export interface TruncateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The content to truncate */
    children: string
    /** Number of lines to show before truncating (uses CSS line-clamp) */
    lines?: number
    /** Maximum number of characters to show (alternative to lines) */
    maxChars?: number
    /** Where to place the ellipsis when using maxChars */
    position?: TruncatePosition
    /** Custom ellipsis string */
    ellipsis?: string
    /** Show tooltip with full text on hover */
    showTooltip?: boolean
}

export function Truncate({
    children,
    lines,
    maxChars,
    position = 'end',
    ellipsis = '...',
    showTooltip = false,
    className = '',
    ...rest
}: TruncateProps) {
    const [isTruncated, setIsTruncated] = useState(false)
    const [showTooltipState, setShowTooltipState] = useState(false)
    const textRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (lines && textRef.current) {
            const element = textRef.current
            setIsTruncated(element.scrollHeight > element.clientHeight)
        }
    }, [children, lines])

    // Character-based truncation
    if (maxChars !== undefined && children.length > maxChars) {
        let truncatedText: string

        if (position === 'start') {
            truncatedText = ellipsis + children.slice(children.length - maxChars)
        } else if (position === 'middle') {
            const halfLength = Math.floor(maxChars / 2)
            truncatedText =
                children.slice(0, halfLength) +
                ellipsis +
                children.slice(children.length - halfLength)
        } else {
            truncatedText = children.slice(0, maxChars) + ellipsis
        }

        return (
            <div
                className={`relative ${className}`}
                title={showTooltip ? children : undefined}
                {...rest}
            >
                {truncatedText}
            </div>
        )
    }

    // Line-based truncation using CSS
    if (lines) {
        const lineClampClasses = [
            'overflow-hidden',
            className,
        ]
            .filter(Boolean)
            .join(' ')

        const style = {
            display: '-webkit-box',
            WebkitLineClamp: lines,
            WebkitBoxOrient: 'vertical' as const,
        }

        return (
            <div
                ref={textRef}
                className={lineClampClasses}
                style={style}
                title={showTooltip && isTruncated ? children : undefined}
                onMouseEnter={() => showTooltip && setShowTooltipState(true)}
                onMouseLeave={() => setShowTooltipState(false)}
                {...rest}
            >
                {children}
            </div>
        )
    }

    // No truncation
    return (
        <div className={className} {...rest}>
            {children}
        </div>
    )
}
