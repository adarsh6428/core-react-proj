import { Progress } from '@nvest-solutions/common-react-components'

/**
 * ConfigLoadingSpinner — Placeholder shown while product config is loading
 */
export function ConfigLoadingSpinner() {
    return (
        <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-3">
                <Progress
                    variant="circular"
                    mode="indeterminate"
                    size="sm"
                    aria-label="Loading fields"
                />
                <p className="text-sm text-muted-foreground">
                    Loading fields...
                </p>
            </div>
        </div>
    )
}
