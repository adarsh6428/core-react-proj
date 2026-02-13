import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router'

function ComingSoon() {
    const { t } = useTranslation()

    return (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
            <p className="text-lg">{t('Coming Soon')}</p>
        </div>
    )
}

export { ComingSoon }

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
