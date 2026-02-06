import axios from 'axios'
import { useEffect } from 'react'

export function useAxiosInterceptors() {
    useEffect(() => {
        // Request interceptor
        const requestInterceptor = axios.interceptors.request.use(
            (config) => {
                // You can add auth tokens here if needed
                // const token = localStorage.getItem('token')
                // if (token) {
                //     config.headers.Authorization = `Bearer ${token}`
                // }
                return config
            },
            (error) => {
                return Promise.reject(error)
            }
        )

        // Response interceptor
        const responseInterceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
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

        // Cleanup function to eject interceptors when component unmounts
        return () => {
            axios.interceptors.request.eject(requestInterceptor)
            axios.interceptors.response.eject(responseInterceptor)
        }
    }, [])
}
