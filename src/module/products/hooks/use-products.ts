import { useQuery } from '@tanstack/react-query'

import { productService } from '../services/product.service'

export function useProducts() {
    return useQuery({
        queryKey: ['products'],
        queryFn: productService.getAllProducts,
    })
}

export function useProduct(id: number) {
    return useQuery({
        queryKey: ['product', id],
        queryFn: () => productService.getProduct(id),
        enabled: id > 0,
    })
}
