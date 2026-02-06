export interface Step {
    label: string
    description?: string
    optional?: boolean
}

export interface StepperProps {
    steps: Step[]
    activeStep: number
    orientation?: 'horizontal' | 'vertical'
    size?: 'sm' | 'md' | 'lg'
    className?: string
}

const sizeClasses = {
    sm: {
        indicator: 'h-6 w-6 text-xs',
        label: 'text-xs',
        description: 'text-xs',
        connector: 'h-0.5', // horizontal
        connectorVertical: 'w-0.5 min-h-4',
        gap: 'gap-1',
    },
    md: {
        indicator: 'h-8 w-8 text-sm',
        label: 'text-sm',
        description: 'text-xs',
        connector: 'h-0.5',
        connectorVertical: 'w-0.5 min-h-6',
        gap: 'gap-1.5',
    },
    lg: {
        indicator: 'h-10 w-10 text-base',
        label: 'text-base',
        description: 'text-sm',
        connector: 'h-0.5',
        connectorVertical: 'w-0.5 min-h-8',
        gap: 'gap-2',
    },
} as const

function CheckIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

export function Stepper({
    steps,
    activeStep,
    orientation = 'horizontal',
    size = 'md',
    className = '',
}: StepperProps) {
    const isHorizontal = orientation === 'horizontal'
    const sizes = sizeClasses[size]

    const containerClasses = [
        'flex',
        isHorizontal ? 'flex-row items-start' : 'flex-col',
        className,
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <ol className={containerClasses} aria-label="Progress">
            {steps.map((step, index) => {
                const isCompleted = index < activeStep
                const isActive = index === activeStep
                const isLast = index === steps.length - 1

                const indicatorClasses = [
                    'flex shrink-0 items-center justify-center rounded-full font-medium transition-colors',
                    sizes.indicator,
                    isCompleted
                        ? 'bg-primary text-background'
                        : isActive
                          ? 'border-2 border-primary bg-background text-primary'
                          : 'border-2 border-muted-foreground/30 bg-background text-muted-foreground',
                ].join(' ')

                const labelClasses = [
                    'font-medium transition-colors',
                    sizes.label,
                    isCompleted || isActive
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                ].join(' ')

                const descriptionClasses = [
                    sizes.description,
                    'text-muted-foreground',
                ].join(' ')

                const connectorClasses = isHorizontal
                    ? [
                          'flex-1 mx-2 self-center',
                          sizes.connector,
                          isCompleted ? 'bg-primary' : 'bg-border',
                      ].join(' ')
                    : [
                          'ml-4 my-1',
                          sizes.connectorVertical,
                          isCompleted ? 'bg-primary' : 'bg-border',
                      ].join(' ')

                // For horizontal, step content is below the indicator
                // For vertical, step content is to the right of the indicator
                const stepContentClasses = isHorizontal
                    ? ['flex flex-col items-center', sizes.gap].join(' ')
                    : ['flex flex-row items-start', sizes.gap].join(' ')

                const textContainerClasses = isHorizontal
                    ? 'flex flex-col text-center'
                    : 'flex flex-col'

                return (
                    <li
                        key={index}
                        className={[
                            'flex',
                            isHorizontal
                                ? 'flex-1 flex-col items-center'
                                : 'flex-col',
                        ].join(' ')}
                        aria-current={isActive ? 'step' : undefined}
                    >
                        <div className={stepContentClasses}>
                            {/* Indicator with number or checkmark */}
                            <span className={indicatorClasses}>
                                {isCompleted ? (
                                    <CheckIcon className="h-1/2 w-1/2" />
                                ) : (
                                    <span>{index + 1}</span>
                                )}
                            </span>

                            {/* Label and description */}
                            <div className={textContainerClasses}>
                                <span className={labelClasses}>
                                    {step.label}
                                    {step.optional && (
                                        <span className="ml-1 text-muted-foreground font-normal">
                                            (Optional)
                                        </span>
                                    )}
                                </span>
                                {step.description && (
                                    <span className={descriptionClasses}>
                                        {step.description}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Connector line */}
                        {!isLast && (
                            <div
                                className={connectorClasses}
                                aria-hidden="true"
                            />
                        )}
                    </li>
                )
            })}
        </ol>
    )
}
