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

export const router = createBrowserRouter([
    {
        Component: RootLayout,
        ErrorBoundary: RouteErrorFallback,
        children: [
            { path: PATHS.HOME, Component: Home },
            { path: PATHS.DASHBOARD, Component: Dashboard },
            { path: PATHS.COMPONENTS, Component: Components },
            { path: PATHS.ABOUT, Component: About },
            { path: PATHS.PROFILE, Component: Profile },
            { path: PATHS.PRODUCTS, Component: Products },
            { path: PATHS.QUOTATION, Component: Quotation },
            { path: '*', Component: NotFound },
        ],
    },
])
