import { useTranslation } from 'react-i18next'

import type { PresetColor } from '../constants/theme.constants'
import { PRIMARY_PRESETS, ACCENT_PRESETS } from '../constants/theme.constants'

interface CustomThemePickerProps {
    selectedPrimary: string | null
    selectedAccent: string | null
    onPrimaryChange: (color: PresetColor) => void
    onAccentChange: (color: PresetColor) => void
}

function ColorGrid({
    presets,
    selectedValue,
    onSelect,
    label,
}: {
    presets: PresetColor[]
    selectedValue: string | null
    onSelect: (color: PresetColor) => void
    label: string
}) {
    return (
        <div className="space-y-3">
            <h4 className="text-sm font-medium">{label}</h4>
            <div className="grid grid-cols-6 gap-2">
                {presets.map((color) => (
                    <button
                        key={color.label}
                        type="button"
                        onClick={() => onSelect(color)}
                        title={color.label}
                        className={`group relative h-8 w-8 rounded-full transition-transform hover:scale-110 ${
                            selectedValue === color.value
                                ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                                : ''
                        }`}
                        style={{ backgroundColor: color.hex }}
                    >
                        <span className="sr-only">{color.label}</span>
                    </button>
                ))}
            </div>
        </div>
    )
}

export function CustomThemePicker({
    selectedPrimary,
    selectedAccent,
    onPrimaryChange,
    onAccentChange,
}: CustomThemePickerProps) {
    const { t } = useTranslation()

    return (
        <div className="rounded-xl border border-border p-6 space-y-6 bg-card">
            <div>
                <h3 className="text-base font-semibold">
                    {t('Customize Your Theme')}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                    {t(
                        'Pick a primary and accent color from the presets below.'
                    )}
                </p>
            </div>

            <ColorGrid
                presets={PRIMARY_PRESETS}
                selectedValue={selectedPrimary}
                onSelect={onPrimaryChange}
                label={t('Primary Color')}
            />

            <ColorGrid
                presets={ACCENT_PRESETS}
                selectedValue={selectedAccent}
                onSelect={onAccentChange}
                label={t('Accent Color')}
            />

            {selectedPrimary && selectedAccent && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium">{t('Preview')}</h4>
                    <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground w-14">
                                    {t('Primary')}
                                </span>
                                <div
                                    className="h-6 w-20 rounded"
                                    style={{
                                        backgroundColor: PRIMARY_PRESETS.find(
                                            (c) => c.value === selectedPrimary
                                        )?.hex,
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground w-14">
                                    {t('Accent')}
                                </span>
                                <div
                                    className="h-6 w-20 rounded"
                                    style={{
                                        backgroundColor: ACCENT_PRESETS.find(
                                            (c) => c.value === selectedAccent
                                        )?.hex,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
