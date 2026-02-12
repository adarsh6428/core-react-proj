import { Progress } from '@nvest-solutions/common-react-components'

interface FullScreenLoaderProps {
    message?: string
}

export function FullScreenLoader({ message }: FullScreenLoaderProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="text-center space-y-4">
                <Progress
                    variant="circular"
                    mode="indeterminate"
                    aria-label="Loading"
                />
                {message && (
                    <p className="text-sm text-muted-foreground">{message}</p>
                )}
            </div>
        </div>
    )
}
