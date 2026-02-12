import { useSyncExternalStore } from 'react'

import { getApiLoading, subscribeApiLoading } from './http-client'

export function useApiLoading() {
    return useSyncExternalStore(subscribeApiLoading, getApiLoading)
}
