import { Button, InfoBox } from '@nvest-solutions/common-react-components'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import {
    RHFCheckbox,
    RHFRadio,
    RHFTextField,
    RHFTextarea,
    RHFToggle,
} from '@/lib/rhf'

import { DEFAULT_PROFILE_FORM_DATA } from './constants/profile.constants'
import type { ProfileFormData } from './types/profile.types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ProfilePage() {
    const { t } = useTranslation()

    const { control, handleSubmit, reset } = useForm<ProfileFormData>({
        defaultValues: DEFAULT_PROFILE_FORM_DATA,
    })

    const accountTypeOptions = [
        { value: 'personal', label: t('Personal Account') },
        { value: 'business', label: t('Business Account') },
        { value: 'enterprise', label: t('Enterprise Account') },
    ]

    const onSubmit = (data: ProfileFormData) => {
        console.log('Form submitted:', data)
        alert('Profile updated successfully!')
    }

    return (
        <div className="space-y-8 max-w-3xl">
            {/* Header */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-full text-primary">
                        👤
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold">
                            {t('Profile Settings')}
                        </h2>
                        <p className="text-muted-foreground">
                            {t(
                                'Manage your account information and preferences'
                            )}
                        </p>
                    </div>
                </div>
            </div>

            {/* Info Box */}
            <InfoBox variant="info" title={t('Form Components Demo')}>
                {t(
                    'This page demonstrates various form components from the library including TextField, Textarea, Checkbox, Radio, and Toggle.'
                )}
            </InfoBox>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Personal Information Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('Personal Information')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Update your personal details')}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <RHFTextField
                            control={control}
                            name="firstName"
                            label={t('First Name')}
                            placeholder={t('Enter your first name')}
                            rules={{
                                required: t('First name is required'),
                            }}
                        />

                        <RHFTextField
                            control={control}
                            name="lastName"
                            label={t('Last Name')}
                            placeholder={t('Enter your last name')}
                            rules={{
                                required: t('Last name is required'),
                            }}
                        />
                    </div>

                    <RHFTextField
                        control={control}
                        name="email"
                        label={t('Email Address')}
                        fieldType="email"
                        placeholder={t('your.email@example.com')}
                        rules={{
                            required: t('Email is required'),
                            pattern: {
                                value: EMAIL_PATTERN,
                                message: t(
                                    'Please enter a valid email address'
                                ),
                            },
                        }}
                    />

                    <RHFTextField
                        control={control}
                        name="phone"
                        label={t('Phone Number')}
                        fieldType="phone"
                        placeholder={t('+1 (555) 123-4567')}
                    />

                    <RHFTextarea
                        control={control}
                        name="bio"
                        label={t('Bio')}
                        helperText={t('Brief description for your profile')}
                        placeholder={t('Tell us about yourself...')}
                        rows={4}
                    />
                </section>

                {/* Account Type Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('Account Type')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Select your account type')}
                        </p>
                    </div>

                    <RHFRadio
                        control={control}
                        name="accountType"
                        options={accountTypeOptions}
                        orientation="vertical"
                    />
                </section>

                {/* Preferences Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('Preferences')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('Manage your notification settings')}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                                <label className="font-medium">
                                    {t('Email Notifications')}
                                </label>
                                <p className="text-sm text-muted-foreground">
                                    {t(
                                        'Receive email updates about your account'
                                    )}
                                </p>
                            </div>
                            <RHFToggle
                                control={control}
                                name="emailNotifications"
                            />
                        </div>

                        <RHFCheckbox
                            control={control}
                            name="newsletter"
                            label={t('Subscribe to newsletter')}
                            description={t(
                                'Get weekly updates about new features and improvements'
                            )}
                        />
                    </div>
                </section>

                {/* Form Actions */}
                <div className="flex items-center gap-3">
                    <Button type="submit" variant="contained">
                        {t('Save Changes')}
                    </Button>
                    <Button
                        type="button"
                        variant="outlined"
                        onClick={() => reset()}
                    >
                        {t('Reset')}
                    </Button>
                </div>
            </form>

            {/* Success Message (could be shown conditionally) */}
            <InfoBox
                variant="success"
                icon={<span>✅</span>}
                title={t('Auto-save Enabled')}
                className="hidden"
            >
                {t('Your changes are automatically saved as you type.')}
            </InfoBox>
        </div>
    )
}
