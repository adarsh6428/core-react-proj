import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

import { ErrorFallback } from './error-fallback'

interface ErrorBoundaryState {
    error: Error | null
}

export class ErrorBoundary extends Component<
    { children: ReactNode },
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = { error: null }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { error }
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('ErrorBoundary caught:', error, info.componentStack)
    }

    render() {
        if (!this.state.error) return this.props.children
        return <ErrorFallback error={this.state.error} />
    }
}
