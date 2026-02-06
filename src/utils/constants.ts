// Application constants used across pages

// Tech stack list - Used in About Page
export const TECHNOLOGIES = [
    'React 19',
    'TypeScript',
    'React Router v7',
    'Tailwind CSS v4',
    'Vite',
    'Storybook',
    'i18next',
] as const

// Account type options - Used in Profile Page
export const ACCOUNT_TYPE_OPTIONS = [
    { value: 'personal', label: 'Personal' },
    { value: 'business', label: 'Business' },
    { value: 'enterprise', label: 'Enterprise' },
] as const

// Default form data - Used in Profile Page
export const DEFAULT_PROFILE_FORM_DATA = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: '',
    newsletter: false,
    emailNotifications: true,
}

// Dashboard stats - Used in Dashboard Page
export const DASHBOARD_STATS = {
    totalViews: '1,234',
    totalViewsChange: '+12.3%',
    activeUsers: '567',
    activeUsersChange: '+8.1%',
    reportsGenerated: '89',
    reportsGeneratedChange: '+23.5%',
    conversionRate: '3.2%',
    avgSession: '4:32',
} as const

// Common CSS classes
export const CSS_CLASSES = {
    card: 'p-6 border rounded-lg bg-white shadow-sm',
    buttonGroup: 'flex justify-center gap-4 pt-4',
    grid: {
        responsive: 'grid grid-cols-1 md:grid-cols-3 gap-6',
        twoCols: 'grid grid-cols-1 md:grid-cols-2 gap-4',
    },
    text: {
        muted: 'text-muted-foreground',
        title: 'text-2xl font-semibold',
        subtitle: 'text-sm text-muted-foreground',
    },
} as const
