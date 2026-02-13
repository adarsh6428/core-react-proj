import { Button, Toggle } from '@nvest-solutions/common-react-components'
import { useTranslation } from 'react-i18next'
import { LuMonitor, LuRotateCcw } from 'react-icons/lu'

import type { ColorTheme } from '@/context/theme'
import { useTheme } from '@/context/theme'

import { CustomThemePicker } from './components/custom-theme-picker'
import { ThemeCard, CustomThemeCard } from './components/theme-card'
import {
    THEME_CARDS,
    PRIMARY_PRESETS,
    ACCENT_PRESETS,
} from './constants/theme.constants'
import type { PresetColor } from './constants/theme.constants'

export default function DisplaySettings() {
    const { t } = useTranslation()
    const {
        colorTheme,
        mode,
        customColors,
        setColorTheme,
        setMode,
        toggleMode,
        setCustomColors,
    } = useTheme()

    const handleThemeSelect = (theme: ColorTheme) => {
        setColorTheme(theme)
    }

    const handleCustomSelect = () => {
        setColorTheme('custom')
        if (!customColors) {
            setCustomColors({
                primary: PRIMARY_PRESETS[6].value,
                accent: ACCENT_PRESETS[1].value,
            })
        }
    }

    const handlePrimaryChange = (color: PresetColor) => {
        setCustomColors({
            primary: color.value,
            accent: customColors?.accent ?? ACCENT_PRESETS[1].value,
        })
    }

    const handleAccentChange = (color: PresetColor) => {
        setCustomColors({
            primary: customColors?.primary ?? PRIMARY_PRESETS[6].value,
            accent: color.value,
        })
    }

    const handleResetDefaults = () => {
        setColorTheme('nvest')
        setMode('light')
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <LuMonitor className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">{t('Display')}</h2>
                        <p className="text-sm text-muted-foreground">
                            {t(
                                'Customize theme, patterns, and visual appearance'
                            )}
                        </p>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    startIcon={<LuRotateCcw className="h-4 w-4" />}
                    onClick={handleResetDefaults}
                >
                    {t('Reset to Defaults')}
                </Button>
            </div>

            {/* Color Theme Section */}
            <section className="space-y-4">
                <div>
                    <h3 className="text-lg font-semibold">
                        {t('Color Theme')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('Choose your preferred color scheme')}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {THEME_CARDS.map((theme) => (
                        <ThemeCard
                            key={theme.id}
                            theme={theme}
                            isSelected={colorTheme === theme.id}
                            onSelect={() => handleThemeSelect(theme.id)}
                        />
                    ))}
                    <CustomThemeCard
                        isSelected={colorTheme === 'custom'}
                        onSelect={handleCustomSelect}
                    />
                </div>
            </section>

            {/* Custom Theme Picker */}
            {colorTheme === 'custom' && (
                <CustomThemePicker
                    selectedPrimary={customColors?.primary ?? null}
                    selectedAccent={customColors?.accent ?? null}
                    onPrimaryChange={handlePrimaryChange}
                    onAccentChange={handleAccentChange}
                />
            )}

            {/* Dark Mode Toggle */}
            <section className="space-y-4">
                <h3 className="text-lg font-semibold">
                    {t('Appearance Mode')}
                </h3>
                <div className="flex items-center justify-between rounded-xl border border-border p-4">
                    <div>
                        <p className="font-medium">{t('Dark Mode')}</p>
                        <p className="text-sm text-muted-foreground">
                            {t('Switch between light and dark appearance')}
                        </p>
                    </div>
                    <Toggle checked={mode === 'dark'} onChange={toggleMode} />
                </div>
            </section>
        </div>
    )
}
