import { createBrowserRouter } from 'react-router'

import RootLayout from '@/components/layouts/RootLayout'
import { RouteErrorFallback } from '@/components/layouts/RouteErrorFallback'
import Dashboard from '@/module/dashboard/dashboard'
import Products from '@/module/products/products'
import Profile from '@/module/profile/profile'
import Quotation from '@/module/quotation/quotation'
import About from '@/pages/about'
import Components from '@/pages/components'
import Home from '@/pages/home'
import NotFound from '@/pages/not-found'
import { PATHS } from '@/routes/paths'

export interface RouteHandle {
    title?: string
    description?: string
}

export const router = createBrowserRouter([
    {
        Component: RootLayout,
        ErrorBoundary: RouteErrorFallback,
        children: [
            {
                path: PATHS.HOME,
                Component: Home,
                handle: {
                    description:
                        'A modern React component library built with TypeScript, Tailwind CSS, and best practices',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.DASHBOARD,
                Component: Dashboard,
                handle: {
                    title: 'Dashboard',
                    description: 'View stats, analytics, and quick actions',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.COMPONENTS,
                Component: Components,
                handle: {
                    title: 'Components',
                    description:
                        'Interactive demos of InfoBox, ReadMore, and Truncate components',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.ABOUT,
                Component: About,
                handle: {
                    title: 'About',
                    description:
                        'Learn about the project architecture, tech stack, and key features',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.PROFILE,
                Component: Profile,
                handle: {
                    title: 'Profile',
                    description: 'User profile settings and form examples',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.PRODUCTS,
                Component: Products,
                handle: {
                    title: 'Products',
                    description: 'Browse and view product details',
                } satisfies RouteHandle,
            },
            {
                path: PATHS.QUOTATION,
                Component: Quotation,
                handle: {
                    title: 'Quotation',
                    description:
                        'Create insurance quotations with the multi-step wizard',
                } satisfies RouteHandle,
            },
            {
                path: '*',
                Component: NotFound,
                handle: {
                    title: 'Page Not Found',
                } satisfies RouteHandle,
            },
        ],
    },
])
