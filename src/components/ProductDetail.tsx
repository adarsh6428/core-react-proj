import axios from 'axios'
import { useEffect, useState } from 'react'

interface Product {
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

export default function ProductDetail() {
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true)
                const response = await axios.get<Product>(
                    'https://fakestoreapi.com/products/1'
                )
                setProduct(response.data)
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
            <div className="flex items-center justify-center p-8">
                <div className="text-lg">Loading product...</div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-red-500">Error: {error}</div>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-gray-500">No product found</div>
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
                            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                Add to Cart
                            </button>
                            <button className="border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                                Save for Later
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
