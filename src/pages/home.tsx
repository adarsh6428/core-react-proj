import { useTranslation } from 'react-i18next'

export default function HomePage() {
    const { t } = useTranslation()

    return (
        <div>
            <h2 className="text-2xl font-semibold">{t('appTitle')}</h2>
        </div>
    )
}
