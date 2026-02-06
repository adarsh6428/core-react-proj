# Form Components

Form components for text input including specialized field types and text areas.

## Components in This Document

1. [TextField](#textfield) - Single-line text input with specialized types
2. [Textarea](#textarea) - Multi-line text input with auto-resize

---

## TextField

**Location:** `src/components/text-field/text-field.tsx`

### Overview

TextField is a comprehensive text input component with support for multiple specialized field types including text, number, amount (currency), email, phone, and password. It includes built-in formatting, validation states, and accessibility features.

### Key Features

- **Specialized Field Types**: text, number, amount, email, phone, password
- **Amount Formatting**: Automatic currency formatting with comma separators
- **Password Toggle**: Show/hide password functionality
- **Validation States**: Error messages with red styling
- **Helper Text**: Additional context below the field
- **Required Fields**: Visual asterisk indicator
- **Disabled State**: Grayed-out, non-interactive state
- **Start/End Adornments**: Icons or text before/after input

### Props Reference

```typescript
interface TextFieldProps {
    /** Input label displayed above the field */
    label?: string

    /** Type of input field */
    fieldType?: 'text' | 'number' | 'amount' | 'email' | 'phone' | 'password'

    /** Current input value (controlled) */
    value: string

    /** Change handler */
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void

    /** Placeholder text */
    placeholder?: string

    /** Error message to display */
    error?: string

    /** Helper text shown below input */
    helperText?: string

    /** Marks field as required (shows asterisk) */
    required?: boolean

    /** Disables the input */
    disabled?: boolean

    /** Content shown before input (icon or text) */
    startAdornment?: React.ReactNode

    /** Content shown after input (icon or text) */
    endAdornment?: React.ReactNode

    /** Additional CSS classes */
    className?: string
}
```

### Basic Usage

#### Simple Text Field

```tsx
import { useState } from 'react'
import { TextField } from '@/components/text-field/text-field'

export default function NameForm() {
    const [name, setName] = useState('')

    return (
        <TextField
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
        />
    )
}
```

#### Email Field

```tsx
const [email, setEmail] = useState('')

<TextField
    label="Email Address"
    fieldType="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="you@example.com"
    helperText="We'll never share your email"
/>
```

#### Password Field

```tsx
const [password, setPassword] = useState('')

<TextField
    label="Password"
    fieldType="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    helperText="Must be at least 8 characters"
    required
/>
```

### Specialized Field Types

#### Amount (Currency) Field

Automatically formats numbers with commas and handles decimal places.

```tsx
const [amount, setAmount] = useState('')

<TextField
    label="Salary"
    fieldType="amount"
    value={amount}
    onChange={(e) => setAmount(e.target.value)}
    startAdornment="$"
    placeholder="0.00"
/>

// User types: "123456.78"
// Displays as: "$123,456.78"
```

#### Phone Number Field

```tsx
const [phone, setPhone] = useState('')

<TextField
    label="Phone Number"
    fieldType="phone"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="(555) 123-4567"
/>
```

#### Number Field

```tsx
const [age, setAge] = useState('')

<TextField
    label="Age"
    fieldType="number"
    value={age}
    onChange={(e) => setAge(e.target.value)}
    placeholder="18"
/>
```

### Validation and Error Handling

```tsx
const [email, setEmail] = useState('')
const [emailError, setEmailError] = useState('')

const validateEmail = (value: string) => {
    if (!value) {
        setEmailError('Email is required')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setEmailError('Please enter a valid email')
    } else {
        setEmailError('')
    }
}

;<TextField
    label="Email"
    fieldType="email"
    value={email}
    onChange={(e) => {
        setEmail(e.target.value)
        validateEmail(e.target.value)
    }}
    error={emailError}
    required
/>
```

### With Adornments

```tsx
import { SearchIcon, AtSymbolIcon } from '@/icons'

{
    /* Icon adornment */
}
;<TextField
    label="Search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    startAdornment={<SearchIcon className="w-5 h-5 text-gray-400" />}
    placeholder="Search..."
/>

{
    /* Text adornment */
}
;<TextField
    label="Website"
    value={website}
    onChange={(e) => setWebsite(e.target.value)}
    startAdornment="https://"
    endAdornment=".com"
/>

{
    /* Currency field */
}
;<TextField
    label="Price"
    fieldType="amount"
    value={price}
    onChange={(e) => setPrice(e.target.value)}
    startAdornment="$"
    endAdornment="USD"
/>
```

### Form Integration

```tsx
interface FormData {
    email: string
    password: string
    amount: string
}

export default function PaymentForm() {
    const [formData, setFormData] = useState<FormData>({
        email: '',
        password: '',
        amount: '',
    })
    const [errors, setErrors] = useState<Partial<FormData>>({})

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        // Validate and submit
    }

    const handleChange =
        (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
            setFormData((prev) => ({ ...prev, [field]: e.target.value }))
            // Clear error on change
            if (errors[field]) {
                setErrors((prev) => ({ ...prev, [field]: '' }))
            }
        }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
                label="Email"
                fieldType="email"
                value={formData.email}
                onChange={handleChange('email')}
                error={errors.email}
                required
            />

            <TextField
                label="Password"
                fieldType="password"
                value={formData.password}
                onChange={handleChange('password')}
                error={errors.password}
                required
            />

            <TextField
                label="Amount"
                fieldType="amount"
                value={formData.amount}
                onChange={handleChange('amount')}
                error={errors.amount}
                startAdornment="$"
            />

            <Button type="submit">Submit</Button>
        </form>
    )
}
```

---

## Textarea

**Location:** `src/components/textarea/textarea.tsx`

### Overview

Textarea is a multi-line text input component with automatic height adjustment, character counting, and maximum length enforcement.

### Key Features

- **Auto-Resize**: Grows/shrinks based on content
- **Character Counter**: Shows current length and maximum
- **Max Length**: Enforces character limit
- **Min Rows**: Minimum visible lines
- **Validation States**: Error messages
- **Disabled State**: Non-interactive state

### Props Reference

```typescript
interface TextareaProps {
    /** Textarea label */
    label?: string

    /** Current value (controlled) */
    value: string

    /** Change handler */
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void

    /** Placeholder text */
    placeholder?: string

    /** Error message */
    error?: string

    /** Helper text below textarea */
    helperText?: string

    /** Marks as required */
    required?: boolean

    /** Disables interaction */
    disabled?: boolean

    /** Minimum number of visible rows */
    minRows?: number

    /** Maximum character count */
    maxLength?: number

    /** Shows character counter (current/max) */
    showCharCount?: boolean

    /** Auto-resize based on content */
    autoResize?: boolean
}
```

### Basic Usage

```tsx
import { useState } from 'react'
import { Textarea } from '@/components/textarea/textarea'

export default function MessageForm() {
    const [message, setMessage] = useState('')

    return (
        <Textarea
            label="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            minRows={4}
        />
    )
}
```

### With Character Limit

```tsx
const [bio, setBio] = useState('')

<Textarea
    label="Bio"
    value={bio}
    onChange={(e) => setBio(e.target.value)}
    maxLength={500}
    showCharCount
    helperText="Tell us about yourself"
    autoResize
/>

// Displays: "245 / 500" character counter
```

### Auto-Resize

```tsx
const [notes, setNotes] = useState('')

<Textarea
    label="Notes"
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    minRows={3}
    autoResize
    placeholder="Add your notes..."
/>

// Textarea automatically grows as user types
```

### With Validation

```tsx
const [description, setDescription] = useState('')
const [error, setError] = useState('')

const validate = (value: string) => {
    if (value.length < 10) {
        setError('Description must be at least 10 characters')
    } else {
        setError('')
    }
}

;<Textarea
    label="Product Description"
    value={description}
    onChange={(e) => {
        setDescription(e.target.value)
        validate(e.target.value)
    }}
    error={error}
    minRows={4}
    maxLength={1000}
    showCharCount
    required
/>
```

### Form Integration

```tsx
interface FeedbackForm {
    name: string
    email: string
    feedback: string
}

export default function FeedbackForm() {
    const [form, setForm] = useState<FeedbackForm>({
        name: '',
        email: '',
        feedback: '',
    })

    return (
        <form className="space-y-4">
            <TextField
                label="Name"
                value={form.name}
                onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                required
            />

            <TextField
                label="Email"
                fieldType="email"
                value={form.email}
                onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                required
            />

            <Textarea
                label="Feedback"
                value={form.feedback}
                onChange={(e) =>
                    setForm((prev) => ({ ...prev, feedback: e.target.value }))
                }
                placeholder="Share your thoughts..."
                minRows={5}
                maxLength={500}
                showCharCount
                autoResize
                required
            />

            <Button type="submit">Submit Feedback</Button>
        </form>
    )
}
```

## Common Patterns

### Required Field Indicators

```tsx
<TextField
    label="Email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    required // Shows red asterisk after label
/>
```

### Disabled State

```tsx
<TextField
    label="Username"
    value="john_doe"
    onChange={() => {}}
    disabled // Grayed out, non-interactive
    helperText="Username cannot be changed"
/>
```

### Real-Time Validation

```tsx
const [username, setUsername] = useState('')
const [usernameError, setUsernameError] = useState('')

const checkUsername = async (value: string) => {
    if (value.length < 3) {
        setUsernameError('Username must be at least 3 characters')
        return
    }

    const exists = await checkIfUsernameExists(value)
    if (exists) {
        setUsernameError('Username is already taken')
    } else {
        setUsernameError('')
    }
}

;<TextField
    label="Username"
    value={username}
    onChange={(e) => {
        setUsername(e.target.value)
        checkUsername(e.target.value)
    }}
    error={usernameError}
/>
```

## Accessibility

Both TextField and Textarea follow WCAG 2.1 Level AA guidelines:

- **Labels**: Always associated with inputs using `htmlFor`
- **Required Fields**: Marked with `aria-required="true"` and visual asterisk
- **Error Messages**: Linked with `aria-describedby` and `aria-invalid`
- **Helper Text**: Associated with `aria-describedby`
- **Disabled State**: Properly marked with `disabled` attribute
- **Focus Management**: Clear focus indicators
- **Screen Reader Support**: All states announced properly

## Best Practices

1. **Always Provide Labels**: Never use placeholder as a label substitute
2. **Use Appropriate Field Types**: Email for emails, password for passwords, etc.
3. **Show Clear Error Messages**: Tell users what's wrong and how to fix it
4. **Validate Appropriately**: Client-side for UX, server-side for security
5. **Use Helper Text**: Provide examples or requirements before user makes errors
6. **Mark Required Fields**: Use the required prop consistently
7. **Limit Max Length**: Especially for textareas to prevent excessive input
8. **Auto-Resize Textareas**: Better UX than fixed-height scrolling boxes

## Related Components

- **Button** - Form submission buttons
- **Dropdown** - Selection inputs
- **DatePicker** - Date inputs
- **Checkbox/Radio** - Boolean/choice inputs

## Examples in Codebase

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Live examples
- [src/pages/profile.tsx](../src/pages/profile.tsx) - Form usage (if exists)
