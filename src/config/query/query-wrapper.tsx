import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { queryClient } from './query-client'

interface QueryWrapperProps {
    children: ReactNode
}

export function QueryWrapper({ children }: QueryWrapperProps) {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}
