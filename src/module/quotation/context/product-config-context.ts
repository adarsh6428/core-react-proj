/**
 * ProductConfigContext — separated from provider to satisfy react-refresh/only-export-components
 */
import { createContext } from 'react'

import type { ProductConfigContextType } from './product-config-provider'

export const ProductConfigContext =
    createContext<ProductConfigContextType | null>(null)
