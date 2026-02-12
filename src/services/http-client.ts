import axios, {
    type AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios'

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
    baseURL: 'http://15.207.48.230:45900',
})

// Request interceptor — adds auth headers + tracks loading
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        activeRequests++
        notify()
        config.headers.APIKey =
            '94CFF2C3FE6B5232DAD8D16F65F4C95005D9A4233F2CC7F6BB557C86897BB2D58A27DEAED01867FC32B13C8B1AE4A8C6094F71B5F6B0BA5E0D693322B529543F'
        config.headers.RegCode = 'KIWI'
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
