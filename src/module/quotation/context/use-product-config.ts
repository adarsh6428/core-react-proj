import { useContext } from 'react'

import { ProductConfigContext } from './product-config-context'
import type { ProductConfigContextType } from './product-config-provider'

export function useProductConfig(): ProductConfigContextType {
    const context = useContext(ProductConfigContext)
    if (!context) {
        throw new Error(
            'useProductConfig must be used within a ProductConfigProvider'
        )
    }
    return context
}
