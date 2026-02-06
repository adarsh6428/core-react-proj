import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/button'
import { Checkbox } from '@/components/checkbox'
import { InfoBox } from '@/components/info-box'
import { Radio } from '@/components/radio'
import { TextField } from '@/components/text-field'
import { Textarea } from '@/components/textarea'
import { Toggle } from '@/components/toggle'
import { DEFAULT_PROFILE_FORM_DATA } from '@/utils/constants'
import { validateRequiredFields, validateEmail } from '@/utils/form-helpers'
import { UserIcon, CheckCircleIcon } from '@/utils/icons'

export default function ProfilePage() {
    const { t } = useTranslation()

    const [formData, setFormData] = useState(DEFAULT_PROFILE_FORM_DATA)
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

    const [accountType, setAccountType] = useState('personal')

    const accountTypeOptions = [
        { value: 'personal', label: t('profilePage.accountType.personal') },
        { value: 'business', label: t('profilePage.accountType.business') },
        { value: 'enterprise', label: t('profilePage.accountType.enterprise') },
    ]

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
        // Clear error when user starts typing
        if (formErrors[e.target.name]) {
            setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }))
        }
    }

    const handleCheckboxChange = (name: string, checked: boolean) => {
        setFormData((prev) => ({ ...prev, [name]: checked }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        // Validate required fields
        const requiredFields = ['firstName', 'lastName', 'email']
        const validation = validateRequiredFields(formData, requiredFields)

        // Additional email validation
        if (formData.email && !validateEmail(formData.email)) {
            validation.errors.email = 'Please enter a valid email address'
            validation.isValid = false
        }

        setFormErrors(validation.errors)

        if (validation.isValid) {
            console.log('Form submitted:', { ...formData, accountType })
            alert('Profile updated successfully!')
        } else {
            alert('Please fix the errors in the form')
        }
    }

    return (
        <div className="space-y-8 max-w-3xl">
            {/* Header */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-full text-primary">
                        <UserIcon />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold">
                            {t('profilePage.title')}
                        </h2>
                        <p className="text-muted-foreground">
                            {t('profilePage.subtitle')}
                        </p>
                    </div>
                </div>
            </div>

            {/* Info Box */}
            <InfoBox variant="info" title={t('profilePage.demoInfo.title')}>
                {t('profilePage.demoInfo.message')}
            </InfoBox>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Information Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('profilePage.personalInfo.title')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('profilePage.personalInfo.description')}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <TextField
                            label={t('profilePage.personalInfo.firstName')}
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            placeholder={t(
                                'profilePage.personalInfo.firstNamePlaceholder'
                            )}
                        />

                        <TextField
                            label={t('profilePage.personalInfo.lastName')}
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            placeholder={t(
                                'profilePage.personalInfo.lastNamePlaceholder'
                            )}
                        />
                    </div>

                    <TextField
                        label={t('profilePage.personalInfo.email')}
                        name="email"
                        fieldType="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder={t(
                            'profilePage.personalInfo.emailPlaceholder'
                        )}
                    />

                    <TextField
                        label={t('profilePage.personalInfo.phone')}
                        name="phone"
                        fieldType="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder={t(
                            'profilePage.personalInfo.phonePlaceholder'
                        )}
                    />

                    <Textarea
                        label={t('profilePage.personalInfo.bio')}
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        placeholder={t(
                            'profilePage.personalInfo.bioPlaceholder'
                        )}
                        rows={4}
                        helperText={t('profilePage.personalInfo.bioHelper')}
                    />
                </section>

                {/* Account Type Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('profilePage.accountType.title')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('profilePage.accountType.description')}
                        </p>
                    </div>

                    <Radio
                        options={accountTypeOptions}
                        value={accountType}
                        onChange={setAccountType}
                        orientation="vertical"
                    />
                </section>

                {/* Preferences Section */}
                <section className="border rounded-lg p-6 bg-white shadow-sm space-y-6">
                    <div className="border-b pb-2">
                        <h3 className="text-xl font-semibold">
                            {t('profilePage.preferences.title')}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                            {t('profilePage.preferences.description')}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex-1">
                                <label className="font-medium">
                                    {t(
                                        'profilePage.preferences.emailNotifications'
                                    )}
                                </label>
                                <p className="text-sm text-muted-foreground">
                                    {t(
                                        'profilePage.preferences.emailNotificationsDesc'
                                    )}
                                </p>
                            </div>
                            <Toggle
                                checked={formData.emailNotifications}
                                onChange={(checked) =>
                                    handleCheckboxChange(
                                        'emailNotifications',
                                        checked
                                    )
                                }
                            />
                        </div>

                        <Checkbox
                            label={t('profilePage.preferences.newsletter')}
                            checked={formData.newsletter}
                            onChange={(e) =>
                                handleCheckboxChange(
                                    'newsletter',
                                    e.target.checked
                                )
                            }
                            description={t(
                                'profilePage.preferences.newsletterDesc'
                            )}
                        />
                    </div>
                </section>

                {/* Form Actions */}
                <div className="flex items-center gap-3">
                    <Button type="submit" variant="contained">
                        {t('profilePage.actions.saveChanges')}
                    </Button>
                    <Button
                        type="button"
                        variant="outlined"
                        onClick={() => {
                            setFormData({
                                firstName: '',
                                lastName: '',
                                email: '',
                                phone: '',
                                bio: '',
                                newsletter: false,
                                emailNotifications: true,
                            })
                            setAccountType('personal')
                        }}
                    >
                        {t('profilePage.actions.reset')}
                    </Button>
                </div>
            </form>

            {/* Success Message (could be shown conditionally) */}
            <InfoBox
                variant="success"
                icon={<CheckCircleIcon />}
                title={t('profilePage.autoSave.title')}
                className="hidden"
            >
                {t('profilePage.autoSave.message')}
            </InfoBox>
        </div>
    )
}
