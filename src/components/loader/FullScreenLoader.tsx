interface FullScreenLoaderProps {
    message?: string
}

export function FullScreenLoader({ message }: FullScreenLoaderProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="text-center space-y-4">
                <div className="relative mx-auto h-10 w-10">
                    <div
                        className="absolute inset-0 rounded-full border-4 border-muted"
                        aria-hidden="true"
                    />
                    <div
                        className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent"
                        style={{
                            animation: 'loader-spin 0.8s linear infinite',
                        }}
                    />
                </div>
                {message && (
                    <p className="text-sm text-muted-foreground">{message}</p>
                )}
            </div>

            <style>{`
                @keyframes loader-spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    )
}
