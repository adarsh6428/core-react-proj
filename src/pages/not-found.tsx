import { Link } from 'react-router'

import { PATHS } from '@/routes/paths'

export default function NotFoundPage() {
    return (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
            <h2 className="text-4xl font-bold">404</h2>
            <p className="text-muted-foreground">Page not found</p>
            <Link to={PATHS.HOME} className="text-primary underline">
                Go home
            </Link>
        </div>
    )
}
