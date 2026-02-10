import { api } from '@/services/http-client'

import type { Product } from '../types/product.types'

export const productService = {
    getProduct: async (id: number): Promise<Product> => {
        const response = await api.get<Product>(`/products/${id}`)
        return response.data
    },

    getAllProducts: async (): Promise<Product[]> => {
        const response = await api.get<Product[]>('/products')
        return response.data
    },

    getProductsByCategory: async (category: string): Promise<Product[]> => {
        const response = await api.get<Product[]>(
            `/products/category/${category}`
        )
        return response.data
    },

    getCategories: async (): Promise<string[]> => {
        const response = await api.get<string[]>('/products/categories')
        return response.data
    },
}
