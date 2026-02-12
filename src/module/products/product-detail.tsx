import {
    Button,
    InfoBox,
    Skeleton,
} from '@nvest-solutions/common-react-components'
import { useEffect, useState } from 'react'

import { productService } from './services/product.service'
import type { Product } from './types/product.types'

export default function ProductDetailPage() {
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true)
                const data = await productService.getProduct(1)
                setProduct(data)
                setError(null)
            } catch (err) {
                setError('Failed to fetch product data')
                console.error('Error fetching product:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchProduct()
    }, [])

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-6">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="md:flex">
                        <div className="md:w-1/3">
                            <Skeleton
                                variant="rectangular"
                                width="100%"
                                height={256}
                            />
                        </div>
                        <div className="md:w-2/3 p-6 space-y-4">
                            <Skeleton variant="text" width="80%" height={32} />
                            <div className="flex items-center gap-4">
                                <Skeleton
                                    variant="text"
                                    width="100px"
                                    height={36}
                                />
                                <Skeleton
                                    variant="text"
                                    width="140px"
                                    height={20}
                                />
                            </div>
                            <Skeleton
                                variant="rounded"
                                width="100px"
                                height={28}
                            />
                            <Skeleton variant="text" lines={4} />
                            <div className="flex gap-4 pt-4">
                                <Skeleton
                                    variant="rounded"
                                    width="120px"
                                    height={40}
                                />
                                <Skeleton
                                    variant="rounded"
                                    width="130px"
                                    height={40}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto p-6">
                <InfoBox variant="error" title="Error">
                    {error}
                </InfoBox>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="max-w-4xl mx-auto p-6">
                <InfoBox variant="info" title="No Product Found">
                    No product data available at this time.
                </InfoBox>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="md:flex">
                    <div className="md:w-1/3">
                        <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-64 object-cover md:h-full"
                        />
                    </div>
                    <div className="md:w-2/3 p-6">
                        <h1 className="text-2xl font-bold mb-2">
                            {product.title}
                        </h1>
                        <div className="flex items-center mb-4">
                            <span className="text-3xl font-bold text-green-600">
                                ${product.price}
                            </span>
                            <div className="ml-4">
                                <div className="flex items-center">
                                    <span className="text-yellow-500">★</span>
                                    <span className="ml-1 text-gray-600">
                                        {product.rating.rate} (
                                        {product.rating.count} reviews)
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="mb-4">
                            <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                                {product.category}
                            </span>
                        </div>
                        <p className="text-gray-700 mb-6">
                            {product.description}
                        </p>
                        <div className="flex gap-4">
                            <Button variant="contained">Add to Cart</Button>
                            <Button variant="outlined">Save for Later</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
