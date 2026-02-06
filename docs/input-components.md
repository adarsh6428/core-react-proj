# Input Components

Binary and choice input components including checkboxes, radio buttons, and toggle switches.

## Components in This Document

1. [Checkbox](#checkbox) - Binary selection with indeterminate state
2. [Radio](#radio) - Single selection from multiple options
3. [Toggle](#toggle) - iOS-style on/off switch

---

## Checkbox

**Location:** `src/components/checkbox/checkbox.tsx`

### Overview

Checkbox component for binary selections with support for indeterminate state (useful for "select all" scenarios), labels, error states, and disabled state.

### Key Features

- **Binary Selection**: Checked or unchecked
- **Indeterminate State**: Third state for partial selections (select all)
- **Label Support**: Built-in label with proper association
- **Error States**: Red styling for validation errors
- **Helper Text**: Additional context below checkbox
- **Disabled State**: Non-interactive grayed out state
- **Keyboard Navigation**: Space to toggle, Tab to move focus

### Props Reference

```typescript
interface CheckboxProps {
    /** Checkbox label */
    label?: string

    /** Checked state (controlled) */
    checked: boolean

    /** Change handler */
    onChange: (checked: boolean) => void

    /** Indeterminate state (for "select all" scenarios) */
    indeterminate?: boolean

    /** Error message */
    error?: string

    /** Helper text below checkbox */
    helperText?: string

    /** Disables interaction */
    disabled?: boolean

    /** HTML name attribute */
    name?: string

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Checkbox } from '@/components/checkbox/checkbox'

export default function TermsForm() {
    const [accepted, setAccepted] = useState(false)

    return (
        <Checkbox
            label="I agree to the terms and conditions"
            checked={accepted}
            onChange={setAccepted}
        />
    )
}
```

### With Error State

```tsx
const [agreedToTerms, setAgreedToTerms] = useState(false)
const [error, setError] = useState('')

const handleSubmit = () => {
    if (!agreedToTerms) {
        setError('You must agree to the terms')
        return
    }
    // Submit form
}

;<Checkbox
    label="I agree to the terms and conditions"
    checked={agreedToTerms}
    onChange={(checked) => {
        setAgreedToTerms(checked)
        setError('') // Clear error on change
    }}
    error={error}
/>
```

### With Helper Text

```tsx
<Checkbox
    label="Subscribe to newsletter"
    checked={subscribed}
    onChange={setSubscribed}
    helperText="Receive weekly updates about new features"
/>
```

### Indeterminate State (Select All)

The indeterminate state is used when you have a parent checkbox that controls multiple child checkboxes. It shows a dash (-) instead of a checkmark when some but not all children are selected.

```tsx
interface Task {
    id: string
    title: string
    completed: boolean
}

export default function TaskList() {
    const [tasks, setTasks] = useState<Task[]>([
        { id: '1', title: 'Task 1', completed: true },
        { id: '2', title: 'Task 2', completed: false },
        { id: '3', title: 'Task 3', completed: false },
    ])

    const allCompleted = tasks.every((t) => t.completed)
    const someCompleted = tasks.some((t) => t.completed) && !allCompleted

    const handleSelectAll = (checked: boolean) => {
        setTasks(tasks.map((t) => ({ ...t, completed: checked })))
    }

    const handleToggleTask = (id: string) => {
        setTasks(
            tasks.map((t) =>
                t.id === id ? { ...t, completed: !t.completed } : t
            )
        )
    }

    return (
        <div>
            {/* Parent checkbox with indeterminate state */}
            <Checkbox
                label="Select All"
                checked={allCompleted}
                indeterminate={someCompleted}
                onChange={handleSelectAll}
            />

            {/* Child checkboxes */}
            <div className="ml-6 space-y-2">
                {tasks.map((task) => (
                    <Checkbox
                        key={task.id}
                        label={task.title}
                        checked={task.completed}
                        onChange={() => handleToggleTask(task.id)}
                    />
                ))}
            </div>
        </div>
    )
}
```

### Multiple Checkboxes (Form)

```tsx
interface Preferences {
    notifications: boolean
    newsletter: boolean
    updates: boolean
}

export default function PreferencesForm() {
    const [prefs, setPrefs] = useState<Preferences>({
        notifications: false,
        newsletter: false,
        updates: false,
    })

    const handleChange = (key: keyof Preferences) => (checked: boolean) => {
        setPrefs((prev) => ({ ...prev, [key]: checked }))
    }

    return (
        <div className="space-y-3">
            <Checkbox
                label="Push notifications"
                checked={prefs.notifications}
                onChange={handleChange('notifications')}
                helperText="Get notified about important updates"
            />

            <Checkbox
                label="Email newsletter"
                checked={prefs.newsletter}
                onChange={handleChange('newsletter')}
                helperText="Weekly digest of new content"
            />

            <Checkbox
                label="Product updates"
                checked={prefs.updates}
                onChange={handleChange('updates')}
            />
        </div>
    )
}
```

---

## Radio

**Location:** `src/components/radio/radio.tsx`

### Overview

Radio component for selecting a single option from multiple choices. Radio buttons are mutually exclusive within a group.

### Key Features

- **Single Selection**: Only one option can be selected at a time
- **Keyboard Navigation**: Arrow keys to move between options, Space to select
- **Orientation**: Horizontal or vertical layout
- **Error States**: Validation error display
- **Disabled State**: Individual or group-level disabling
- **Accessible**: Proper ARIA roles and keyboard support

### Props Reference

```typescript
interface RadioOption {
    /** Unique value for this option */
    value: string

    /** Display label */
    label: string

    /** Disables this specific option */
    disabled?: boolean

    /** Helper text for this option */
    helperText?: string
}

interface RadioProps {
    /** Group label */
    label?: string

    /** Array of radio options */
    options: RadioOption[]

    /** Currently selected value (controlled) */
    value: string

    /** Change handler */
    onChange: (value: string) => void

    /** Error message for the group */
    error?: string

    /** Disables all options */
    disabled?: boolean

    /** Layout orientation */
    orientation?: 'horizontal' | 'vertical'

    /** HTML name attribute for the group */
    name?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Radio } from '@/components/radio/radio'

export default function PlanSelector() {
    const [plan, setPlan] = useState('')

    return (
        <Radio
            label="Choose your plan"
            options={[
                { value: 'basic', label: 'Basic' },
                { value: 'pro', label: 'Pro' },
                { value: 'enterprise', label: 'Enterprise' },
            ]}
            value={plan}
            onChange={setPlan}
        />
    )
}
```

### With Helper Text

```tsx
<Radio
    label="Billing cycle"
    options={[
        {
            value: 'monthly',
            label: 'Monthly',
            helperText: '$10/month - Cancel anytime',
        },
        {
            value: 'yearly',
            label: 'Yearly',
            helperText: '$100/year - Save 20%',
        },
    ]}
    value={billingCycle}
    onChange={setBillingCycle}
/>
```

### Horizontal Orientation

```tsx
<Radio
    label="Gender"
    options={[
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' },
        { value: 'other', label: 'Other' },
    ]}
    value={gender}
    onChange={setGender}
    orientation="horizontal"
/>
```

### With Disabled Options

```tsx
<Radio
    label="Subscription tier"
    options={[
        { value: 'free', label: 'Free' },
        { value: 'basic', label: 'Basic - $10/mo' },
        {
            value: 'premium',
            label: 'Premium - $50/mo',
            disabled: true,
            helperText: 'Not available in your region',
        },
    ]}
    value={tier}
    onChange={setTier}
/>
```

### Form Integration with Validation

```tsx
interface ShippingForm {
    shippingMethod: string
    // other fields...
}

export default function CheckoutForm() {
    const [form, setForm] = useState<ShippingForm>({
        shippingMethod: '',
    })
    const [errors, setErrors] = useState<
        Partial<Record<keyof ShippingForm, string>>
    >({})

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (!form.shippingMethod) {
            setErrors({ shippingMethod: 'Please select a shipping method' })
            return
        }

        // Submit form
    }

    return (
        <form onSubmit={handleSubmit}>
            <Radio
                label="Shipping method"
                options={[
                    {
                        value: 'standard',
                        label: 'Standard Shipping',
                        helperText: '5-7 business days - Free',
                    },
                    {
                        value: 'express',
                        label: 'Express Shipping',
                        helperText: '2-3 business days - $10',
                    },
                    {
                        value: 'overnight',
                        label: 'Overnight',
                        helperText: 'Next business day - $25',
                    },
                ]}
                value={form.shippingMethod}
                onChange={(value) => {
                    setForm((prev) => ({ ...prev, shippingMethod: value }))
                    setErrors((prev) => ({ ...prev, shippingMethod: '' }))
                }}
                error={errors.shippingMethod}
            />

            <Button type="submit">Continue to Payment</Button>
        </form>
    )
}
```

---

## Toggle

**Location:** `src/components/toggle/toggle.tsx`

### Overview

Toggle is an iOS-style switch component for binary on/off states. It's visually distinct from checkboxes and typically used for settings or instant-apply options.

### Key Features

- **iOS-Style Switch**: Animated sliding toggle
- **Instant Feedback**: Visual animation on toggle
- **Label Support**: Left or right label placement
- **Error States**: Validation error display
- **Disabled State**: Non-interactive grayed state
- **Accessible**: Keyboard support and ARIA attributes

### Props Reference

```typescript
interface ToggleProps {
    /** Toggle label */
    label?: string

    /** Checked/on state (controlled) */
    checked: boolean

    /** Change handler */
    onChange: (checked: boolean) => void

    /** Error message */
    error?: string

    /** Helper text below toggle */
    helperText?: string

    /** Disables interaction */
    disabled?: boolean

    /** Label placement */
    labelPlacement?: 'left' | 'right'

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Toggle } from '@/components/toggle/toggle'

export default function SettingsPanel() {
    const [enabled, setEnabled] = useState(false)

    return (
        <Toggle
            label="Enable notifications"
            checked={enabled}
            onChange={setEnabled}
        />
    )
}
```

### With Helper Text

```tsx
<Toggle
    label="Dark mode"
    checked={darkMode}
    onChange={setDarkMode}
    helperText="Use dark theme across the application"
/>
```

### Settings List

```tsx
interface Settings {
    notifications: boolean
    autoSave: boolean
    analytics: boolean
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<Settings>({
        notifications: true,
        autoSave: true,
        analytics: false,
    })

    const handleToggle = (key: keyof Settings) => (checked: boolean) => {
        setSettings((prev) => ({ ...prev, [key]: checked }))
    }

    return (
        <div className="space-y-4">
            <Toggle
                label="Push notifications"
                checked={settings.notifications}
                onChange={handleToggle('notifications')}
                helperText="Receive push notifications on your device"
            />

            <Toggle
                label="Auto-save"
                checked={settings.autoSave}
                onChange={handleToggle('autoSave')}
                helperText="Automatically save your work"
            />

            <Toggle
                label="Share analytics"
                checked={settings.analytics}
                onChange={handleToggle('analytics')}
                helperText="Help us improve by sharing anonymous usage data"
            />
        </div>
    )
}
```

### Instant-Apply Settings

Unlike checkboxes that often require a "Save" button, toggles typically apply changes immediately.

```tsx
export default function AppSettings() {
    const [settings, setSettings] = useState({
        soundEnabled: true,
        vibrationEnabled: true,
    })

    const handleToggle =
        (key: keyof typeof settings) => async (checked: boolean) => {
            // Update local state immediately for instant feedback
            setSettings((prev) => ({ ...prev, [key]: checked }))

            // Persist to backend
            try {
                await updateSettings({ [key]: checked })
            } catch (error) {
                // Revert on error
                setSettings((prev) => ({ ...prev, [key]: !checked }))
                alert('Failed to update setting')
            }
        }

    return (
        <div>
            <Toggle
                label="Sound effects"
                checked={settings.soundEnabled}
                onChange={handleToggle('soundEnabled')}
            />

            <Toggle
                label="Vibration"
                checked={settings.vibrationEnabled}
                onChange={handleToggle('vibrationEnabled')}
            />
        </div>
    )
}
```

### Label Placement

```tsx
{
    /* Label on right (default) */
}
;<Toggle
    label="Enable feature"
    checked={enabled}
    onChange={setEnabled}
    labelPlacement="right"
/>

{
    /* Label on left */
}
;<Toggle
    label="Enable feature"
    checked={enabled}
    onChange={setEnabled}
    labelPlacement="left"
/>
```

## Common Patterns

### Checkbox vs Radio vs Toggle - When to Use

**Use Checkbox when:**

- User can select multiple options (multi-select)
- Changes require explicit "Save" action
- Part of a form submission
- Example: "Select your interests"

**Use Radio when:**

- User must select exactly one option from a list
- Options are mutually exclusive
- Part of a form submission
- Example: "Choose payment method"

**Use Toggle when:**

- Binary on/off setting
- Change applies immediately (no "Save" button needed)
- Used in settings or preferences
- Example: "Enable dark mode"

### Form Validation Pattern

```tsx
interface FormErrors {
    terms?: string
    plan?: string
}

export default function SignupForm() {
    const [agreedToTerms, setAgreedToTerms] = useState(false)
    const [plan, setPlan] = useState('')
    const [errors, setErrors] = useState<FormErrors>({})

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const newErrors: FormErrors = {}

        if (!agreedToTerms) {
            newErrors.terms = 'You must agree to the terms'
        }

        if (!plan) {
            newErrors.plan = 'Please select a plan'
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        // Submit form
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Radio
                label="Choose your plan"
                options={[
                    { value: 'basic', label: 'Basic - $10/mo' },
                    { value: 'pro', label: 'Pro - $20/mo' },
                ]}
                value={plan}
                onChange={(value) => {
                    setPlan(value)
                    setErrors((prev) => ({ ...prev, plan: '' }))
                }}
                error={errors.plan}
            />

            <Checkbox
                label="I agree to the terms and conditions"
                checked={agreedToTerms}
                onChange={(checked) => {
                    setAgreedToTerms(checked)
                    setErrors((prev) => ({ ...prev, terms: '' }))
                }}
                error={errors.terms}
            />

            <Button type="submit">Sign Up</Button>
        </form>
    )
}
```

## Accessibility

All input components follow WCAG 2.1 Level AA guidelines:

- **Keyboard Navigation**:
    - Checkbox/Toggle: Space to toggle, Tab to move focus
    - Radio: Arrow keys to move between options, Space to select, Tab to move to next group
- **Screen Reader Support**: Proper labels and state announcements
- **Focus Indicators**: Clear visual focus for keyboard users
- **ARIA Attributes**: `role`, `aria-checked`, `aria-disabled`, etc.
- **Error Association**: Errors linked with `aria-describedby` and `aria-invalid`
- **Color Independence**: Not relying solely on color for state indication

## Best Practices

1. **Always Provide Labels**: Never rely on visual-only indicators
2. **Use Appropriate Component**: Checkbox for multi-select, Radio for single-select, Toggle for instant settings
3. **Group Related Options**: Use fieldsets for radio groups
4. **Provide Helper Text**: Explain what the option does or its consequences
5. **Disable Thoughtfully**: Only disable if option is truly unavailable, provide helper text explaining why
6. **Validate Clearly**: Show clear error messages when validation fails
7. **Keyboard Support**: Ensure all components are fully keyboard accessible

## Related Components

- **TextField** - Text input often used with these components in forms
- **Button** - Form submission buttons
- **Dropdown** - Another way to select from multiple options

## Examples in Codebase

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Interactive examples
