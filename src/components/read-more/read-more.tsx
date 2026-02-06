import { useState, type HTMLAttributes, type ReactNode } from 'react'

export interface ReadMoreProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children'
> {
    /** The content to display (can be truncated) */
    children: ReactNode
    /** Maximum number of characters to show when collapsed */
    maxChars?: number
    /** Text to show for "read more" action */
    readMoreText?: string
    /** Text to show for "read less" action */
    readLessText?: string
    /** Whether to start in expanded state */
    defaultExpanded?: boolean
    /** Optional custom class for the toggle button */
    buttonClassName?: string
}

export function ReadMore({
    children,
    maxChars = 150,
    readMoreText = 'Read more',
    readLessText = 'Read less',
    defaultExpanded = false,
    buttonClassName = '',
    className = '',
    ...rest
}: ReadMoreProps) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded)

    const text = typeof children === 'string' ? children : String(children)
    const shouldTruncate = text.length > maxChars

    const displayText =
        isExpanded || !shouldTruncate
            ? text
            : text.slice(0, maxChars).trim() + '...'

    const buttonClasses = [
        'text-sm font-medium text-primary hover:underline cursor-pointer focus:outline-2 focus:outline-offset-2 focus:outline-primary ml-1',
        buttonClassName,
    ]
        .filter(Boolean)
        .join(' ')

    if (!shouldTruncate) {
        return (
            <div className={className} {...rest}>
                {children}
            </div>
        )
    }

    return (
        <div className={className} {...rest}>
            <span>{displayText}</span>
            <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className={buttonClasses}
                aria-expanded={isExpanded}
            >
                {isExpanded ? readLessText : readMoreText}
            </button>
        </div>
    )
}
