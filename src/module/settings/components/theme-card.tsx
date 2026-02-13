import { Chip } from '@nvest-solutions/common-react-components'
import { useTranslation } from 'react-i18next'
import { LuCheck, LuPlus } from 'react-icons/lu'

import type { ThemeCardData } from '../constants/theme.constants'

interface ThemeCardProps {
    theme: ThemeCardData
    isSelected: boolean
    onSelect: () => void
}

export function ThemeCard({ theme, isSelected, onSelect }: ThemeCardProps) {
    const { t } = useTranslation()

    return (
        <button
            type="button"
            onClick={onSelect}
            className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                isSelected
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/40 hover:shadow-sm'
            }`}
        >
            {isSelected && (
                <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <LuCheck className="h-3 w-3" />
                </div>
            )}

            <div className="space-y-2 mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-12">
                        {t('Primary')}
                    </span>
                    <div className="flex gap-1">
                        {theme.primarySwatches.map((color, i) => (
                            <div
                                key={i}
                                className="h-5 w-5 rounded"
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-12">
                        {t('Accent')}
                    </span>
                    <div className="flex gap-1">
                        {theme.accentSwatches.map((color, i) => (
                            <div
                                key={i}
                                className="h-5 w-5 rounded"
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{t(theme.name)}</span>
                {theme.badge && (
                    <Chip size="sm" variant="filled">
                        {t(theme.badge)}
                    </Chip>
                )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
                {t(theme.description)}
            </p>
        </button>
    )
}

interface CustomThemeCardProps {
    isSelected: boolean
    onSelect: () => void
}

export function CustomThemeCard({
    isSelected,
    onSelect,
}: CustomThemeCardProps) {
    const { t } = useTranslation()

    return (
        <button
            type="button"
            onClick={onSelect}
            className={`relative rounded-xl border-2 border-dashed p-4 text-left transition-all ${
                isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/40'
            }`}
        >
            {isSelected && (
                <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <LuCheck className="h-3 w-3" />
                </div>
            )}

            <div className="flex items-center justify-center py-4 mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/40">
                    <LuPlus className="h-5 w-5 text-muted-foreground" />
                </div>
            </div>

            <span className="font-medium text-sm">{t('Custom')}</span>
            <p className="text-xs text-muted-foreground mt-0.5">
                {t('Create your own')}
            </p>
        </button>
    )
}
