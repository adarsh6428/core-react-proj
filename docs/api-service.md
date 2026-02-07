# API Service (Axios)

The API service provides a pre-configured Axios instance for making HTTP requests to external APIs.

## Location

`src/services/http-client.ts`

## Overview

The `api` module exports a singleton Axios instance configured with:

- Base URL pointing to the Fake Store API
- 10-second request timeout
- JSON content type header
- Request interceptor (auth token injection point)
- Response interceptor (centralized error handling)

## Architecture

```
src/services/
├── http-client.ts         # Axios instance + interceptors
├── product.service.ts     # Product-specific API calls
└── index.ts               # Public exports
```

### Why a Module-Level Singleton (Not a Hook)

The Axios instance is configured at module level, not inside a React hook. This is intentional:

- **HTTP clients are not React state** — they don't change over time or trigger re-renders
- **Services need access outside React** — `productService` and future services are plain functions, not components
- **Interceptors should live for the app's lifetime** — attaching/detaching them on mount/unmount is fragile and unnecessary
- **Single source of truth** — one instance, one configuration, shared everywhere

## Configuration

```typescript
import axios from 'axios'

export const api = axios.create({
    baseURL: 'https://fakestoreapi.com',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
})
```

| Option         | Value                      | Purpose                           |
| -------------- | -------------------------- | --------------------------------- |
| `baseURL`      | `https://fakestoreapi.com` | All requests are relative to this |
| `timeout`      | `10000` (10s)              | Prevents hanging requests         |
| `Content-Type` | `application/json`         | Default for all requests          |

## Interceptors

### Request Interceptor

Runs before every outgoing request. Currently a passthrough with a placeholder for auth token injection.

```typescript
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Uncomment when auth is implemented:
        // const token = localStorage.getItem('token')
        // if (token) {
        //     config.headers.Authorization = `Bearer ${token}`
        // }
        return config
    },
    (error: AxiosError) => Promise.reject(error)
)
```

**When to modify**: Add auth tokens, request logging, or request transformation here.

### Response Interceptor

Runs after every response. Handles common HTTP error statuses centrally.

```typescript
api.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Handle unauthorized (e.g., redirect to login)
        }
        if (error.response?.status === 500) {
            // Handle server error (e.g., show toast)
        }
        return Promise.reject(error)
    }
)
```

**When to modify**: Add global error toasts, token refresh logic, or redirect-on-401 here.

## Usage

### Creating a Service

Services import `api` and expose typed async methods:

```typescript
import { api } from './api'

export interface Product {
    id: number
    title: string
    price: number
    description: string
    category: string
    image: string
    rating: { rate: number; count: number }
}

export const productService = {
    getProduct: async (id: number): Promise<Product> => {
        const response = await api.get<Product>(`/products/${id}`)
        return response.data
    },

    getAllProducts: async (): Promise<Product[]> => {
        const response = await api.get<Product[]>('/products')
        return response.data
    },
}
```

### Calling from a Component

```tsx
import { productService } from '@/services'
import { useEffect, useState } from 'react'

function ProductList() {
    const [products, setProducts] = useState<Product[]>([])

    useEffect(() => {
        productService.getAllProducts().then(setProducts)
    }, [])

    return (
        <ul>
            {products.map((p) => (
                <li key={p.id}>{p.title}</li>
            ))}
        </ul>
    )
}
```

### Calling Outside React

Because `api` is a plain module export, it works anywhere — not just in components:

```typescript
// In a utility, script, or test
import { productService } from '@/services'

const products = await productService.getAllProducts()
```

## Adding a New Service

1. Create `src/services/{name}.service.ts`
2. Import `api` from `./api`
3. Define your interface and service methods
4. Export from `src/services/index.ts`

```typescript
// src/services/user.service.ts
import { api } from './api'

export interface User {
    id: number
    name: string
    email: string
}

export const userService = {
    getUser: async (id: number): Promise<User> => {
        const response = await api.get<User>(`/users/${id}`)
        return response.data
    },
}
```

## Common Patterns

### Error Handling in Components

```tsx
const [error, setError] = useState<string | null>(null)

const loadData = async () => {
    try {
        const data = await productService.getAllProducts()
        setProducts(data)
    } catch (err) {
        if (axios.isAxiosError(err)) {
            setError(err.response?.data?.message ?? 'Request failed')
        } else {
            setError('An unexpected error occurred')
        }
    }
}
```

### POST / PUT / DELETE Requests

```typescript
export const productService = {
    createProduct: async (data: Omit<Product, 'id'>): Promise<Product> => {
        const response = await api.post<Product>('/products', data)
        return response.data
    },

    updateProduct: async (
        id: number,
        data: Partial<Product>
    ): Promise<Product> => {
        const response = await api.put<Product>(`/products/${id}`, data)
        return response.data
    },

    deleteProduct: async (id: number): Promise<void> => {
        await api.delete(`/products/${id}`)
    },
}
```

## Best Practices

1. **Always use `api`, never raw `axios`** — ensures baseURL, timeout, and interceptors are applied
2. **Type your responses** — use generics (`api.get<Product>`) for type-safe responses
3. **Return `response.data`** — services should unwrap the Axios response and return only the payload
4. **Keep services thin** — one service per domain entity, methods map to API endpoints
5. **Handle errors at the call site** — interceptors handle global concerns; component-level logic handles UI feedback

## Related Files

- [src/services/http-client.ts](../src/services/http-client.ts) — Axios instance and interceptors
- [src/services/product.service.ts](../src/services/product.service.ts) — Product API service
- [src/services/index.ts](../src/services/index.ts) — Public service exports
