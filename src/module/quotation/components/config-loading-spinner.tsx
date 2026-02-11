/**
 * ConfigLoadingSpinner — Placeholder shown while product config is loading
 */
export function ConfigLoadingSpinner() {
    return (
        <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-3">
                <div className="mx-auto h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <p className="text-sm text-muted-foreground">
                    Loading fields...
                </p>
            </div>
        </div>
    )
}
