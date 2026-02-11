import axios, {
    type AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from 'axios'

// Create axios instance with base configuration
export const api = axios.create({
    baseURL: 'http://15.207.48.230:45900',
})

// Request interceptor — adds auth headers
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        config.headers.APIKey =
            '94CFF2C3FE6B5232DAD8D16F65F4C95005D9A4233F2CC7F6BB557C86897BB2D58A27DEAED01867FC32B13C8B1AE4A8C6094F71B5F6B0BA5E0D693322B529543F'
        config.headers.RegCode = 'KIWI'
        return config
    },
    (error: AxiosError) => {
        return Promise.reject(error)
    }
)

// Response interceptor
api.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
        // Handle common errors here
        if (error.response?.status === 401) {
            // Handle unauthorized
        }
        if (error.response?.status === 500) {
            // Handle server error
        }
        return Promise.reject(error)
    }
)
