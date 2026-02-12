import {
    Button,
    Progress,
    Skeleton,
} from '@nvest-solutions/common-react-components'
import { useEffect, useState } from 'react'

import { formatCurrency } from '@/utils'

import { StarIcon } from './components/star-icon'
import { productService } from './services/product.service'
import type { Product } from './types/product.types'

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [detailLoading, setDetailLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Fetch all products on mount
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true)
                const data = await productService.getAllProducts()
                setProducts(data)
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to fetch products'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchProducts()
    }, [])

    // Handle product click - fetch single product details
    const handleProductClick = async (id: number) => {
        try {
            setDetailLoading(true)
            const data = await productService.getProduct(id)
            setSelectedProduct(data)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to fetch product details'
            )
        } finally {
            setDetailLoading(false)
        }
    }

    // Go back to product list
    const handleBackClick = () => {
        setSelectedProduct(null)
    }

    if (loading) {
        return (
            <div className="space-y-8">
                <Skeleton variant="text" width="150px" height={36} />
                <Skeleton variant="text" width="280px" height={20} />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div
                            key={i}
                            className="border rounded-lg p-4 space-y-4"
                        >
                            <Skeleton
                                variant="rounded"
                                width="100%"
                                height={192}
                            />
                            <Skeleton variant="text" lines={2} />
                            <div className="flex items-center justify-between">
                                <Skeleton
                                    variant="text"
                                    width="60px"
                                    height={20}
                                />
                                <Skeleton
                                    variant="text"
                                    width="40px"
                                    height={20}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <h2 className="text-xl font-semibold mb-2">Error</h2>
                <p>{error}</p>
            </div>
        )
    }

    // Show product detail view
    if (selectedProduct) {
        return (
            <div className="space-y-8">
                <Button variant="outlined" onClick={handleBackClick}>
                    ← Back to Products
                </Button>

                <h1 className="text-3xl font-bold">Product Details</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Product Image */}
                    <div className="bg-white p-8 rounded-lg border flex items-center justify-center">
                        <img
                            src={selectedProduct.image}
                            alt={selectedProduct.title}
                            className="max-h-[400px] object-contain"
                        />
                    </div>

                    {/* Product Info */}
                    <div className="space-y-6">
                        <div>
                            <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm capitalize">
                                {selectedProduct.category}
                            </span>
                        </div>

                        <h2 className="text-2xl font-semibold">
                            {selectedProduct.title}
                        </h2>

                        <div className="flex items-center gap-4">
                            <span className="text-3xl font-bold text-primary">
                                {formatCurrency(selectedProduct.price)}
                            </span>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <StarIcon />
                                <span>
                                    {selectedProduct.rating.rate} (
                                    {selectedProduct.rating.count} reviews)
                                </span>
                            </div>
                        </div>

                        <p className="text-muted-foreground leading-relaxed">
                            {selectedProduct.description}
                        </p>

                        <div className="pt-4 border-t">
                            <h3 className="font-semibold mb-2">Product ID</h3>
                            <p className="text-muted-foreground">
                                #{selectedProduct.id}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Show product list
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Products</h1>
            <p className="text-muted-foreground">
                Click on a product to view details
            </p>

            {detailLoading && (
                <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center space-y-3">
                        <Progress
                            variant="circular"
                            mode="indeterminate"
                            size="sm"
                            aria-label="Loading product"
                        />
                        <p className="text-sm text-muted-foreground">
                            Loading product...
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                    <div
                        key={product.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleProductClick(product.id)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                handleProductClick(product.id)
                            }
                        }}
                        className="bg-white border rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <div className="h-48 flex items-center justify-center mb-4">
                            <img
                                src={product.image}
                                alt={product.title}
                                className="max-h-full max-w-full object-contain"
                            />
                        </div>
                        <h3 className="font-semibold text-sm line-clamp-2 mb-2">
                            {product.title}
                        </h3>
                        <div className="flex items-center justify-between">
                            <span className="text-primary font-bold">
                                {formatCurrency(product.price)}
                            </span>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <StarIcon />
                                <span>{product.rating.rate}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
