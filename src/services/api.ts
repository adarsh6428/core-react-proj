import axios from 'axios'

// Create axios instance with base configuration
export const api = axios.create({
    baseURL: 'https://fakestoreapi.com',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Note: Axios interceptors have been moved to useAxiosInterceptors hook
// Import and use the hook in your app root component:
// import { useAxiosInterceptors } from '@/hooks'
// useAxiosInterceptors()
