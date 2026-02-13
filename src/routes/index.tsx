import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'

import RootLayout from '@/components/layouts/RootLayout'
import { RouteErrorFallback } from '@/components/layouts/RouteErrorFallback'
import ComingSoon from '@/module/settings/coming-soon'
import { PATHS } from '@/routes/paths'

const Home = lazy(() => import('@/pages/home'))
const Dashboard = lazy(() => import('@/module/dashboard/dashboard'))
const Components = lazy(() => import('@/pages/components'))
const About = lazy(() => import('@/pages/about'))
const Profile = lazy(() => import('@/module/profile/profile'))
const Products = lazy(() => import('@/module/products/products'))
const Quotation = lazy(() => import('@/module/quotation/quotation'))
const Settings = lazy(() => import('@/module/settings/settings'))
const DisplaySettings = lazy(() => import('@/module/settings/display'))
const NotFound = lazy(() => import('@/pages/not-found'))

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
                path: PATHS.SETTINGS,
                Component: Settings,
                handle: {
                    title: 'Settings',
                    description: 'Customize your application settings',
                } satisfies RouteHandle,
                children: [
                    {
                        path: 'display',
                        Component: DisplaySettings,
                        handle: {
                            title: 'Display Settings',
                            description:
                                'Customize theme and visual appearance',
                        } satisfies RouteHandle,
                    },
                    { path: 'preferences', Component: ComingSoon },
                    { path: 'accessibility', Component: ComingSoon },
                    { path: 'profile', Component: ComingSoon },
                    { path: 'notifications', Component: ComingSoon },
                    { path: 'security', Component: ComingSoon },
                    { path: 'data-cache', Component: ComingSoon },
                ],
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
