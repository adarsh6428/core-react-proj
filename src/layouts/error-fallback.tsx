export function ErrorFallback({ error }: { error: unknown }) {
    const message =
        error instanceof Error ? error.message : 'An unknown error occurred'
    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="flex max-w-md flex-col items-center gap-4 text-center">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-12 text-destructive"
                >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>

                <h1 className="text-xl font-semibold text-foreground">
                    Something went wrong
                </h1>

                <p className="text-sm text-muted-foreground">
                    An unexpected error occurred. Please reload the page to try
                    again.
                </p>

                {import.meta.env.DEV && (
                    <pre className="w-full overflow-auto rounded-md bg-foreground/5 p-3 text-left text-xs text-destructive">
                        {message}
                    </pre>
                )}

                <div className="mt-2 flex gap-3">
                    <a
                        href="/"
                        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-background hover:opacity-90 active:opacity-80"
                    >
                        Go to homepage
                    </a>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-foreground/5 active:bg-foreground/10"
                    >
                        Reload page
                    </button>
                </div>
            </div>
        </div>
    )
}
