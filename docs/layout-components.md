# Layout Components

Components for organizing and structuring content including navigation, dialogs, and multi-step processes.

## Components in This Document

1. [Tabs](#tabs) - Tabbed interface for content organization
2. [Accordion](#accordion) - Collapsible sections
3. [Modal](#modal) - Dialog overlay
4. [Sidebar](#sidebar) - Navigation sidebar
5. [Stepper](#stepper) - Multi-step process indicator

---

## Tabs

**Location:** `src/components/tabs/tabs.tsx`

### Overview

Tabs component provides a tabbed interface for organizing related content into separate panels. Only one panel is visible at a time.

### Key Features

- **Horizontal/Vertical**: Choose layout orientation
- **Keyboard Navigation**: Arrow keys, Home, End
- **Activation Modes**: Manual or automatic (on focus)
- **Disabled Tabs**: Prevent access to specific tabs
- **Keep Mounted**: Optionally preserve inactive panels in DOM
- **Controlled/Uncontrolled**: Support both patterns
- **ARIA Compliant**: Follows WAI-ARIA tabs pattern

### Props Reference

```typescript
interface TabItem {
    /** Unique identifier for the tab */
    value: string

    /** Tab label */
    label: string

    /** Content to display when tab is active */
    content: React.ReactNode

    /** Disables this tab */
    disabled?: boolean
}

interface TabsProps {
    /** Array of tab items */
    items: TabItem[]

    /** Controlled active tab */
    value?: string

    /** Default active tab (uncontrolled) */
    defaultValue?: string

    /** Change handler */
    onChange?: (value: string) => void

    /** Focus behavior: automatic (activates on focus) or manual (requires Enter/Space) */
    activationMode?: 'automatic' | 'manual'

    /** Layout direction */
    orientation?: 'horizontal' | 'vertical'

    /** Keep inactive panels in DOM (for preserving state) */
    keepMounted?: boolean

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { Tabs } from '@/components/tabs/tabs'

export default function SettingsPage() {
    return (
        <Tabs
            items={[
                {
                    value: 'account',
                    label: 'Account',
                    content: <AccountSettings />,
                },
                {
                    value: 'security',
                    label: 'Security',
                    content: <SecuritySettings />,
                },
                {
                    value: 'notifications',
                    label: 'Notifications',
                    content: <NotificationSettings />,
                },
            ]}
            defaultValue="account"
        />
    )
}
```

### Controlled Tabs

```tsx
import { useState } from 'react'

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('overview')

    return (
        <div>
            <h1>Dashboard</h1>

            <Tabs
                items={[
                    {
                        value: 'overview',
                        label: 'Overview',
                        content: <Overview />,
                    },
                    {
                        value: 'analytics',
                        label: 'Analytics',
                        content: <Analytics />,
                    },
                    {
                        value: 'reports',
                        label: 'Reports',
                        content: <Reports />,
                    },
                ]}
                value={activeTab}
                onChange={setActiveTab}
            />

            {/* Can control tabs from elsewhere */}
            <Button onClick={() => setActiveTab('analytics')}>
                View Analytics
            </Button>
        </div>
    )
}
```

### Vertical Orientation

```tsx
<Tabs items={profileTabs} orientation="vertical" defaultValue="personal-info" />
```

### With Disabled Tabs

```tsx
<Tabs
    items={[
        { value: 'basic', label: 'Basic Info', content: <BasicInfo /> },
        {
            value: 'advanced',
            label: 'Advanced',
            content: <AdvancedSettings />,
            disabled: !isPremiumUser,
        },
        {
            value: 'billing',
            label: 'Billing',
            content: <Billing />,
            disabled: !hasPaymentMethod,
        },
    ]}
    defaultValue="basic"
/>
```

### Preserve State (Keep Mounted)

By default, inactive tab panels are unmounted. Use `keepMounted` to preserve component state:

```tsx
<Tabs
    items={[
        {
            value: 'form',
            label: 'Form',
            content: <ComplexForm />, // Form state preserved when switching tabs
        },
        {
            value: 'preview',
            label: 'Preview',
            content: <Preview />,
        },
    ]}
    keepMounted // Tabs stay in DOM but hidden
    defaultValue="form"
/>
```

### Integration with URL Routing

```tsx
import { useSearchParams } from 'react-router-dom'

export default function ProductPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'details'

    const handleTabChange = (value: string) => {
        setSearchParams({ tab: value })
    }

    return (
        <Tabs
            items={[
                { value: 'details', label: 'Details', content: <Details /> },
                { value: 'reviews', label: 'Reviews', content: <Reviews /> },
                {
                    value: 'questions',
                    label: 'Q&A',
                    content: <QuestionsAnswers />,
                },
            ]}
            value={activeTab}
            onChange={handleTabChange}
        />
    )
}
// URL will be: /product?tab=reviews
```

---

## Accordion

**Location:** `src/components/accordion/accordion.tsx`

### Overview

Accordion provides collapsible sections that can be expanded or collapsed. Supports single or multiple panels open at once.

### Key Features

- **Single/Multiple Mode**: Control how many panels can be open
- **Keyboard Navigation**: Arrow keys, Home, End
- **Smooth Animations**: Respects prefers-reduced-motion
- **Disabled Items**: Prevent interaction with specific panels
- **Controlled/Uncontrolled**: Both patterns supported
- **ARIA Compliant**: Follows WAI-ARIA accordion pattern

### Props Reference

```typescript
interface AccordionItem {
    /** Unique identifier */
    value: string

    /** Header/trigger content */
    trigger: React.ReactNode

    /** Panel content */
    content: React.ReactNode

    /** Disables this panel */
    disabled?: boolean
}

interface AccordionProps {
    /** Array of accordion items */
    items: AccordionItem[]

    /** Control mode: single (only one open) or multiple (many open) */
    type: 'single' | 'multiple'

    /** Controlled open panel(s) */
    value?: string | string[]

    /** Default open panel(s) (uncontrolled) */
    defaultValue?: string | string[]

    /** Change handler */
    onChange?: (value: string | string[]) => void

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage (Single Mode)

Only one panel can be open at a time:

```tsx
import { Accordion } from '@/components/accordion/accordion'

export default function FAQ() {
    return (
        <Accordion
            type="single"
            items={[
                {
                    value: '1',
                    trigger: 'What is your return policy?',
                    content: 'We offer a 30-day money-back guarantee...',
                },
                {
                    value: '2',
                    trigger: 'How long does shipping take?',
                    content: 'Standard shipping takes 5-7 business days...',
                },
                {
                    value: '3',
                    trigger: 'Do you ship internationally?',
                    content: 'Yes, we ship to over 50 countries...',
                },
            ]}
            defaultValue="1"
        />
    )
}
```

### Multiple Mode

Multiple panels can be open simultaneously:

```tsx
<Accordion
    type="multiple"
    items={[
        {
            value: 'personal',
            trigger: 'Personal Information',
            content: <PersonalInfoForm />,
        },
        {
            value: 'address',
            trigger: 'Address Details',
            content: <AddressForm />,
        },
        {
            value: 'payment',
            trigger: 'Payment Method',
            content: <PaymentForm />,
        },
    ]}
    defaultValue={['personal', 'address']} // Multiple open by default
/>
```

### Controlled Accordion

```tsx
import { useState } from 'react'

export default function ControlledAccordion() {
    const [openPanels, setOpenPanels] = useState<string[]>(['panel1'])

    const handleChange = (value: string[]) => {
        console.log('Open panels:', value)
        setOpenPanels(value)
    }

    return (
        <Accordion
            type="multiple"
            items={accordionItems}
            value={openPanels}
            onChange={handleChange}
        />
    )
}
```

### With Disabled Items

```tsx
<Accordion
    type="single"
    items={[
        {
            value: 'basic',
            trigger: 'Basic Features (Free)',
            content: <BasicFeatures />,
        },
        {
            value: 'premium',
            trigger: 'Premium Features (Locked)',
            content: <PremiumFeatures />,
            disabled: !isPremiumUser,
        },
    ]}
/>
```

### Rich Trigger Content

```tsx
<Accordion
    type="single"
    items={[
        {
            value: '1',
            trigger: (
                <div className="flex items-center justify-between w-full">
                    <span className="font-semibold">Account Settings</span>
                    <Badge>3 updates</Badge>
                </div>
            ),
            content: <AccountSettings />,
        },
    ]}
/>
```

---

## Modal

**Location:** `src/components/modal/modal.tsx`

### Overview

Modal (Dialog) component displays content in a layer above the page. Includes backdrop, focus trap, scroll lock, and keyboard handling.

### Key Features

- **Portal Rendering**: Renders outside DOM hierarchy
- **Focus Trap**: Keeps focus within modal
- **Scroll Lock**: Prevents body scrolling when open
- **Backdrop Click**: Close on clicking outside (configurable)
- **Escape Key**: Close on Escape (configurable)
- **Multiple Sizes**: sm, md, lg, fullscreen
- **Animations**: Respects prefers-reduced-motion
- **Accessible**: ARIA dialog pattern

### Props Reference

```typescript
interface ModalProps {
    /** Controls visibility */
    open: boolean

    /** Close handler */
    onClose: () => void

    /** Modal title */
    title?: string

    /** ARIA description */
    description?: string

    /** Modal size */
    size?: 'sm' | 'md' | 'lg' | 'fullscreen'

    /** Allow closing by clicking backdrop */
    closeOnBackdropClick?: boolean

    /** Allow closing with Escape key */
    closeOnEscape?: boolean

    /** Modal content */
    children: React.ReactNode

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Modal } from '@/components/modal/modal'
import { Button } from '@/components/button/button'

export default function ConfirmationModal() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <Button onClick={() => setIsOpen(true)}>Delete Account</Button>

            <Modal
                open={isOpen}
                onClose={() => setIsOpen(false)}
                title="Confirm Deletion"
                size="md"
            >
                <p>Are you sure you want to delete your account?</p>
                <p className="text-sm text-gray-600 mt-2">
                    This action cannot be undone.
                </p>

                <div className="mt-6 flex gap-2 justify-end">
                    <Button variant="outlined" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        className="bg-red-600"
                        onClick={handleDelete}
                    >
                        Delete
                    </Button>
                </div>
            </Modal>
        </>
    )
}
```

### Different Sizes

```tsx
// Small modal
<Modal open={open} onClose={close} size="sm" title="Small">
    <p>Compact modal content</p>
</Modal>

// Medium (default)
<Modal open={open} onClose={close} size="md" title="Medium">
    <p>Standard modal content</p>
</Modal>

// Large
<Modal open={open} onClose={close} size="lg" title="Large">
    <ComplexForm />
</Modal>

// Fullscreen
<Modal open={open} onClose={close} size="fullscreen" title="Editor">
    <RichTextEditor />
</Modal>
```

### Form Modal

```tsx
export default function AddUserModal() {
    const [isOpen, setIsOpen] = useState(false)
    const [form, setForm] = useState({ name: '', email: '' })
    const [saving, setSaving] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        await saveUser(form)
        setSaving(false)
        setIsOpen(false)
    }

    return (
        <Modal
            open={isOpen}
            onClose={() => setIsOpen(false)}
            title="Add New User"
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <TextField
                    label="Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />

                <TextField
                    label="Email"
                    fieldType="email"
                    value={form.email}
                    onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                    }
                    required
                />

                <div className="flex gap-2 justify-end pt-4">
                    <Button
                        type="button"
                        variant="outlined"
                        onClick={() => setIsOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" loading={saving}>
                        Add User
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
```

### Prevent Accidental Close

```tsx
<Modal
    open={isEditing}
    onClose={handleClose}
    title="Editing Document"
    closeOnBackdropClick={false} // Must use close button
    closeOnEscape={false} // Must confirm before closing
>
    <DocumentEditor />

    <Button
        onClick={() => {
            if (confirm('Discard changes?')) {
                handleClose()
            }
        }}
    >
        Close
    </Button>
</Modal>
```

### Modal with Scrollable Content

```tsx
<Modal open={open} onClose={close} title="Terms and Conditions" size="lg">
    <div className="prose max-h-96 overflow-y-auto">
        {/* Long content scrolls inside modal */}
        <p>{longTermsContent}</p>
    </div>

    <div className="sticky bottom-0 bg-white pt-4 border-t mt-4">
        <Button onClick={acceptTerms} fullWidth>
            I Accept
        </Button>
    </div>
</Modal>
```

---

## Sidebar

**Location:** `src/components/sidebar/sidebar.tsx`

### Overview

Sidebar component provides vertical navigation with collapsible sections, icons, badges, and support for icon-only collapsed state.

### Key Features

- **Collapsible**: Toggle between full and icon-only mode
- **Section Groups**: Organize items into labeled sections
- **Icons & Badges**: Visual indicators
- **Active State**: Highlight current location
- **Disabled Items**: Prevent navigation to certain items
- **Header/Footer Slots**: Custom content areas
- **Multiple Widths**: sm, md, lg
- **Responsive**: Can hide completely on mobile

### Props Reference

```typescript
interface SidebarItem {
    /** Unique identifier */
    id: string

    /** Display label */
    label: string

    /** Icon element */
    icon?: React.ReactNode

    /** Navigation href */
    href?: string

    /** Badge content (number or text) */
    badge?: React.ReactNode

    /** Disables navigation */
    disabled?: boolean
}

interface SidebarSection {
    /** Unique section ID */
    id: string

    /** Section title */
    title?: string

    /** Section items */
    items: SidebarItem[]
}

interface SidebarProps {
    /** Navigation sections */
    sections: SidebarSection[]

    /** Currently active item ID */
    activeId?: string

    /** Item selection handler */
    onSelect?: (id: string) => void

    /** Controlled collapsed state */
    collapsed?: boolean

    /** Show collapse toggle button */
    collapsible?: boolean

    /** Completely hide sidebar */
    hidden?: boolean

    /** Header content (logo, title) */
    header?: React.ReactNode

    /** Footer content (user profile, logout) */
    footer?: React.ReactNode

    /** Sidebar width when expanded */
    width?: 'sm' | 'md' | 'lg'
}
```

### Basic Usage

```tsx
import { Sidebar } from '@/components/sidebar/sidebar'
import { HomeIcon, SettingsIcon, UserIcon } from '@/icons'

export default function AppLayout() {
    const sections = [
        {
            id: 'main',
            title: 'Main',
            items: [
                { id: 'home', label: 'Home', icon: <HomeIcon />, href: '/' },
                {
                    id: 'profile',
                    label: 'Profile',
                    icon: <UserIcon />,
                    href: '/profile',
                },
            ],
        },
        {
            id: 'settings',
            title: 'Settings',
            items: [
                {
                    id: 'settings',
                    label: 'Settings',
                    icon: <SettingsIcon />,
                    href: '/settings',
                },
            ],
        },
    ]

    return (
        <div className="flex">
            <Sidebar sections={sections} activeId="home" />
            <main className="flex-1">{/* Page content */}</main>
        </div>
    )
}
```

### With Badges

```tsx
const sections = [
    {
        id: 'nav',
        items: [
            {
                id: 'messages',
                label: 'Messages',
                icon: <MessageIcon />,
                badge: <span className="bg-red-500 text-white rounded-full px-2">5</span>
            },
            {
                id: 'notifications',
                label: 'Notifications',
                icon: <BellIcon />,
                badge: '12'
            }
        ]
    }
]

<Sidebar sections={sections} />
```

### With Header and Footer

```tsx
<Sidebar
    sections={navigationSections}
    activeId={currentPage}
    header={
        <div className="p-4 border-b">
            <img src="/logo.svg" alt="Logo" className="h-8" />
            <h1 className="text-lg font-bold">My App</h1>
        </div>
    }
    footer={
        <div className="p-4 border-t">
            <div className="flex items-center gap-2">
                <Avatar user={currentUser} />
                <span>{currentUser.name}</span>
            </div>
            <Button variant="text" onClick={logout}>
                Logout
            </Button>
        </div>
    }
/>
```

### Collapsible Sidebar

```tsx
import { useState } from 'react'

export default function DashboardLayout() {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div className="flex">
            <Sidebar
                sections={sections}
                collapsed={collapsed}
                collapsible
                onCollapse={setCollapsed}
            />
            <main className={collapsed ? 'ml-16' : 'ml-64'}>
                {/* Adjust main content margin based on sidebar state */}
            </main>
        </div>
    )
}
```

---

## Stepper

**Location:** `src/components/stepper/stepper.tsx`

### Overview

Stepper shows progress through a multi-step process with completed, active, and upcoming steps clearly indicated.

### Key Features

- **Horizontal/Vertical**: Layout orientation
- **Progress Indication**: Completed, active, pending states
- **Step Descriptions**: Optional detailed text
- **Optional Steps**: Mark non-required steps
- **Multiple Sizes**: sm, md, lg
- **Accessible**: ARIA progress semantics

### Props Reference

```typescript
interface Step {
    /** Step label */
    label: string

    /** Optional description */
    description?: string

    /** Mark as optional step */
    optional?: boolean
}

interface StepperProps {
    /** Array of steps */
    steps: Step[]

    /** Current step index (0-based) */
    activeStep: number

    /** Layout orientation */
    orientation?: 'horizontal' | 'vertical'

    /** Component size */
    size?: 'sm' | 'md' | 'lg'

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Stepper } from '@/components/stepper/stepper'

export default function OnboardingFlow() {
    const [currentStep, setCurrentStep] = useState(0)

    const steps = [
        { label: 'Create account', description: 'Set up your credentials' },
        { label: 'Verify email', description: 'Check your inbox' },
        { label: 'Complete profile', description: 'Tell us about yourself' },
    ]

    return (
        <div>
            <Stepper
                steps={steps}
                activeStep={currentStep}
                orientation="horizontal"
            />

            {/* Step content */}
            <div className="mt-8">
                {currentStep === 0 && <CreateAccountForm />}
                {currentStep === 1 && <VerifyEmail />}
                {currentStep === 2 && <CompleteProfile />}
            </div>

            {/* Navigation */}
            <div className="flex gap-2 mt-8">
                <Button
                    onClick={() => setCurrentStep(currentStep - 1)}
                    disabled={currentStep === 0}
                >
                    Previous
                </Button>
                <Button
                    onClick={() => setCurrentStep(currentStep + 1)}
                    disabled={currentStep === steps.length - 1}
                >
                    {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                </Button>
            </div>
        </div>
    )
}
```

### With Optional Steps

```tsx
const steps = [
    { label: 'Select campaign type' },
    {
        label: 'Create ad group',
        description: 'Optional but recommended',
        optional: true
    },
    { label: 'Create ad' }
]

<Stepper steps={steps} activeStep={1} />
```

### Vertical Stepper

```tsx
<Stepper
    steps={checkoutSteps}
    activeStep={currentStep}
    orientation="vertical"
    size="lg"
/>
```

### Complete Multi-Step Form

```tsx
interface FormData {
    // Step 1
    email: string
    password: string
    // Step 2
    firstName: string
    lastName: string
    // Step 3
    address: string
    city: string
}

export default function SignupWizard() {
    const [currentStep, setCurrentStep] = useState(0)
    const [formData, setFormData] = useState<FormData>({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        address: '',
        city: '',
    })

    const steps = [
        { label: 'Account', description: 'Create your account' },
        { label: 'Personal Info', description: 'Tell us about yourself' },
        { label: 'Address', description: 'Where are you located?' },
    ]

    const isStepValid = (step: number): boolean => {
        switch (step) {
            case 0:
                return !!formData.email && !!formData.password
            case 1:
                return !!formData.firstName && !!formData.lastName
            case 2:
                return !!formData.address && !!formData.city
            default:
                return false
        }
    }

    const handleNext = () => {
        if (isStepValid(currentStep)) {
            setCurrentStep(currentStep + 1)
        }
    }

    const handleBack = () => {
        setCurrentStep(currentStep - 1)
    }

    const handleSubmit = async () => {
        await registerUser(formData)
    }

    return (
        <div className="max-w-2xl mx-auto p-8">
            <Stepper
                steps={steps}
                activeStep={currentStep}
                orientation="horizontal"
            />

            <div className="mt-8">
                {currentStep === 0 && (
                    <div className="space-y-4">
                        <TextField
                            label="Email"
                            fieldType="email"
                            value={formData.email}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    email: e.target.value,
                                })
                            }
                        />
                        <TextField
                            label="Password"
                            fieldType="password"
                            value={formData.password}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    password: e.target.value,
                                })
                            }
                        />
                    </div>
                )}

                {currentStep === 1 && (
                    <div className="space-y-4">
                        <TextField
                            label="First Name"
                            value={formData.firstName}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    firstName: e.target.value,
                                })
                            }
                        />
                        <TextField
                            label="Last Name"
                            value={formData.lastName}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    lastName: e.target.value,
                                })
                            }
                        />
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="space-y-4">
                        <TextField
                            label="Address"
                            value={formData.address}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    address: e.target.value,
                                })
                            }
                        />
                        <TextField
                            label="City"
                            value={formData.city}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    city: e.target.value,
                                })
                            }
                        />
                    </div>
                )}
            </div>

            <div className="flex gap-2 mt-8">
                <Button
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    variant="outlined"
                >
                    Back
                </Button>

                {currentStep < steps.length - 1 ? (
                    <Button
                        onClick={handleNext}
                        disabled={!isStepValid(currentStep)}
                    >
                        Next
                    </Button>
                ) : (
                    <Button
                        onClick={handleSubmit}
                        disabled={!isStepValid(currentStep)}
                    >
                        Submit
                    </Button>
                )}
            </div>
        </div>
    )
}
```

## Accessibility

All layout components follow WCAG 2.1 Level AA guidelines:

- **Keyboard Navigation**: Full keyboard support
- **Focus Management**: Proper focus handling and trapping (Modal)
- **ARIA Patterns**: Following WAI-ARIA design patterns
- **Screen Readers**: Proper announcements and labels
- **Motion**: Respecting prefers-reduced-motion
- **Color Contrast**: Meeting contrast requirements

## Best Practices

1. **Tabs**: Use for related content, limit to 3-7 tabs
2. **Accordion**: Good for FAQs, collapsible forms
3. **Modal**: Use sparingly, ensure easy to close
4. **Sidebar**: Keep navigation simple and organized
5. **Stepper**: Show clear progress, validate before advancing

## Related Components

- **Button** - Navigation and actions
- **Form Components** - Used within modals and steps

## Examples in Codebase

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Interactive examples
