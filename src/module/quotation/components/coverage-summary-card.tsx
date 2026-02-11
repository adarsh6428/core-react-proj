/**
 * CoverageSummaryCard — Coverage section toggle card
 *
 * Shows a coverage option with toggle for addon coverages.
 * Mandatory coverages are always enabled and can't be toggled off.
 */
import { Toggle } from '@nvest-solutions/common-react-components'
import { memo } from 'react'

import type { CoverageSectionConfig } from '../services/types'

interface CoverageSummaryCardProps {
    coverageSection: CoverageSectionConfig
    isEnabled: boolean
    onToggle: (enabled: boolean) => void
    isMandatory?: boolean
    readOnly?: boolean
}

export const CoverageSummaryCard = memo(function CoverageSummaryCard({
    coverageSection,
    isEnabled,
    onToggle,
    isMandatory = false,
    readOnly = false,
}: CoverageSummaryCardProps) {
    const { name, code } = coverageSection

    return (
        <div
            className={[
                'rounded-lg border p-4 transition-colors',
                isEnabled
                    ? 'border-primary/40 bg-primary/5'
                    : 'border-border bg-background',
            ].join(' ')}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium text-foreground truncate">
                            {name}
                        </h4>
                        {isMandatory && (
                            <span className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                                Required
                            </span>
                        )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                        {code}
                    </p>
                </div>

                <Toggle
                    checked={isEnabled}
                    onChange={(checked) => onToggle(checked)}
                    disabled={isMandatory || readOnly}
                    label=""
                />
            </div>
        </div>
    )
})
