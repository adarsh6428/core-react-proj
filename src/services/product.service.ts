import { api } from './http-client'

// Product type based on Fake Store API response
export interface Product {
    id: number
    title: string
    price: number
    description: string
    category: string
    image: string
    rating: {
        rate: number
        count: number
    }
}

export const productService = {
    // Get single product by ID
    getProduct: async (id: number): Promise<Product> => {
        const response = await api.get<Product>(`/products/${id}`)
        return response.data
    },

    // Get all products
    getAllProducts: async (): Promise<Product[]> => {
        const response = await api.get<Product[]>('/products')
        return response.data
    },

    // Get products by category
    getProductsByCategory: async (category: string): Promise<Product[]> => {
        const response = await api.get<Product[]>(
            `/products/category/${category}`
        )
        return response.data
    },

    // Get all categories
    getCategories: async (): Promise<string[]> => {
        const response = await api.get<string[]>('/products/categories')
        return response.data
    },
}
