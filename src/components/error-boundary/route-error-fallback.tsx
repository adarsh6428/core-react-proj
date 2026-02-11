import { useRouteError } from 'react-router'

import { ErrorFallback } from './error-fallback'

export function RouteErrorFallback() {
    const error = useRouteError()
    return <ErrorFallback error={error} />
}
