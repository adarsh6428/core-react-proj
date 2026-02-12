import axios, {
    type AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios'

import { API_BASE_URL, API_KEY, REG_CODE } from '@/config'

// --- Global loading state (useSyncExternalStore-compatible) ---
let activeRequests = 0
const listeners = new Set<() => void>()

function notify() {
    listeners.forEach((l) => l())
}

export function subscribeApiLoading(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export function getApiLoading() {
    return activeRequests > 0
}

// Create axios instance with base configuration
export const api = axios.create({
    baseURL: API_BASE_URL,
})

// Request interceptor — adds auth headers + tracks loading
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        activeRequests++
        notify()
        config.headers.APIKey = API_KEY
        config.headers.RegCode = REG_CODE
        return config
    },
    (error: AxiosError) => {
        activeRequests = Math.max(0, activeRequests - 1)
        notify()
        return Promise.reject(error)
    }
)

// Response interceptor
api.interceptors.response.use(
    (response: AxiosResponse) => {
        activeRequests = Math.max(0, activeRequests - 1)
        notify()
        return response
    },
    (error: AxiosError) => {
        activeRequests = Math.max(0, activeRequests - 1)
        notify()
        if (error.response?.status === 401) {
            // Handle unauthorized
        }
        if (error.response?.status === 500) {
            // Handle server error
        }
        return Promise.reject(error)
    }
)
