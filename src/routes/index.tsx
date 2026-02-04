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
                path: '*',
                lazy: () =>
                    import('@/pages/not-found').then((m) => ({
                        Component: m.default,
                    })),
            },
        ],
    },
])
