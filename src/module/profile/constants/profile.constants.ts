export const ACCOUNT_TYPE_OPTIONS = [
    { value: 'personal', label: 'Personal' },
    { value: 'business', label: 'Business' },
    { value: 'enterprise', label: 'Enterprise' },
] as const

export const DEFAULT_PROFILE_FORM_DATA = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    newsletter: false,
    emailNotifications: true,
}
