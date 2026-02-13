import { Navigate, Outlet, useLocation } from 'react-router'

export default function SettingsPage() {
    const location = useLocation()

    if (location.pathname === '/settings') {
        return <Navigate to="/settings/display" replace />
    }

    return (
        <div className="max-w-6xl">
            <Outlet />
        </div>
    )
}
