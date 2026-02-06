import { createBrowserRouter } from 'react-router'

import { PATHS } from '@/routes/paths'

export const router = createBrowserRouter([
    {
        lazy: () =>
            import('@/layouts/root-layout').then((m) => ({
                Component: m.default,
            })),
        children: [
            {
                path: PATHS.HOME,
                lazy: () =>
                    import('@/pages/home').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.DASHBOARD,
                lazy: () =>
                    import('@/pages/dashboard').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.COMPONENTS,
                lazy: () =>
                    import('@/pages/components').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.COMPONENT_TEST,
                lazy: () =>
                    import('@/pages/component-test').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.ABOUT,
                lazy: () =>
                    import('@/pages/about').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.PROFILE,
                lazy: () =>
                    import('@/pages/profile').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: PATHS.PRODUCTS,
                lazy: () =>
                    import('@/pages/products').then((m) => ({
                        Component: m.default,
                    })),
            },
            {
                path: '*',
                lazy: () =>
                    import('@/pages/not-found').then((m) => ({
                        Component: m.default,
                    })),
            },
        ],
    },
])
