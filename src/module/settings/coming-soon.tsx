import { useTranslation } from 'react-i18next'

export default function ComingSoon() {
    const { t } = useTranslation()

    return (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
            <p className="text-lg">{t('Coming Soon')}</p>
        </div>
    )
}
