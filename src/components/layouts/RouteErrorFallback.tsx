import { useRouteError } from 'react-router'

import { ErrorFallback } from './ErrorFallback'

export function RouteErrorFallback() {
    const error = useRouteError()
    return <ErrorFallback error={error} />
}
