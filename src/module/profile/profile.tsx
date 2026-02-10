import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/button'
import { Checkbox } from '@/components/checkbox'
import { FormControl } from '@/components/form-control'
import { InfoBox } from '@/components/info-box'
import { Radio } from '@/components/radio'
import { TextField } from '@/components/text-field'
import { Textarea } from '@/components/textarea'
import { Toggle } from '@/components/toggle'
import { validateRequiredFields, validateEmail } from '@/utils/form-helpers'

import { DEFAULT_PROFILE_FORM_DATA } from './constants/profile.constants'

export default function ProfilePage() {
    const { t } = useTranslation()

    const [formData, setFormData] = useState(DEFAULT_PROFILE_FORM_DATA)
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

    const [accountType, setAccountType] = useState('personal')

    const accountTypeOptions = [
        { value: 'personal', label: t('Personal Account') },
        { value: 'business', label: t('Business Account') },
        { value: 'enterprise', label: t('Enterprise Account') },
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
            <form onSubmit={handleSubmit} className="space-y-8">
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
                        <FormControl label={t('First Name')}>
                            <TextField
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                placeholder={t('Enter your first name')}
                            />
                        </FormControl>

                        <FormControl label={t('Last Name')}>
                            <TextField
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                placeholder={t('Enter your last name')}
                            />
                        </FormControl>
                    </div>

                    <FormControl label={t('Email Address')}>
                        <TextField
                            name="email"
                            fieldType="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder={t('your.email@example.com')}
                        />
                    </FormControl>

                    <FormControl label={t('Phone Number')}>
                        <TextField
                            name="phone"
                            fieldType="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder={t('+1 (555) 123-4567')}
                        />
                    </FormControl>

                    <FormControl
                        label={t('Bio')}
                        helperText={t('Brief description for your profile')}
                    >
                        <Textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleInputChange}
                            placeholder={t('Tell us about yourself...')}
                            rows={4}
                        />
                    </FormControl>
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
                            label={t('Subscribe to newsletter')}
                            checked={formData.newsletter}
                            onChange={(e) =>
                                handleCheckboxChange(
                                    'newsletter',
                                    e.target.checked
                                )
                            }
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
