# Button Component

The Button component is a versatile, accessible button with multiple variants, sizes, and states.

## Location

`src/components/button/button.tsx`

## Overview

The Button component provides a consistent, accessible button implementation with support for:

- Multiple visual variants (contained, outlined, text, ghost)
- Different sizes (sm, md, lg)
- Loading states with spinner
- Disabled states
- Icon support (left or right)
- Full-width option

## When to Use

- **Contained buttons** - Primary actions (submit forms, confirm dialogs)
- **Outlined buttons** - Secondary actions (cancel, back)
- **Text buttons** - Tertiary actions (links, less emphasis)
- **Ghost buttons** - Minimal actions (toolbar buttons, subtle actions)

## Props Reference

### ButtonProps Interface

```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Visual style variant */
    variant?: 'contained' | 'outlined' | 'text' | 'ghost'

    /** Button size */
    size?: 'sm' | 'md' | 'lg'

    /** Shows loading spinner, disables interaction */
    loading?: boolean

    /** Disables button interaction */
    disabled?: boolean

    /** Makes button full width of container */
    fullWidth?: boolean

    /** Icon to show before button text */
    startIcon?: React.ReactNode

    /** Icon to show after button text */
    endIcon?: React.ReactNode

    /** Button content */
    children: React.ReactNode
}
```

### Prop Details

| Prop        | Type                                             | Default       | Description                            |
| ----------- | ------------------------------------------------ | ------------- | -------------------------------------- |
| `variant`   | `'contained' \| 'outlined' \| 'text' \| 'ghost'` | `'contained'` | Visual style of the button             |
| `size`      | `'sm' \| 'md' \| 'lg'`                           | `'md'`        | Button size affecting padding and font |
| `loading`   | `boolean`                                        | `false`       | Shows spinner and disables button      |
| `disabled`  | `boolean`                                        | `false`       | Disables button interaction            |
| `fullWidth` | `boolean`                                        | `false`       | Button takes full width of container   |
| `startIcon` | `ReactNode`                                      | -             | Icon shown before text                 |
| `endIcon`   | `ReactNode`                                      | -             | Icon shown after text                  |
| `children`  | `ReactNode`                                      | -             | Button label/content (required)        |

All standard HTML button attributes are also supported (onClick, type, form, etc.)

## Basic Usage

### Simple Button

```tsx
import { Button } from '@/components/button/button'

export default function MyComponent() {
    return <Button onClick={() => alert('Clicked!')}>Click Me</Button>
}
```

### Variants

```tsx
<Button variant="contained">Primary Action</Button>
<Button variant="outlined">Secondary Action</Button>
<Button variant="text">Tertiary Action</Button>
<Button variant="ghost">Minimal Action</Button>
```

### Sizes

```tsx
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
```

## Advanced Usage

### With Icons

```tsx
import { SaveIcon, DeleteIcon } from '@/icons'

<Button startIcon={<SaveIcon />}>
    Save
</Button>

<Button endIcon={<DeleteIcon />} variant="outlined">
    Delete
</Button>

{/* Icon only button */}
<Button variant="ghost">
    <SearchIcon />
</Button>
```

### Loading State

```tsx
import { useState } from 'react'

function SaveButton() {
    const [saving, setSaving] = useState(false)

    const handleSave = async () => {
        setSaving(true)
        await saveData()
        setSaving(false)
    }

    return (
        <Button loading={saving} onClick={handleSave}>
            {saving ? 'Saving...' : 'Save Changes'}
        </Button>
    )
}
```

### Form Submission

```tsx
<form onSubmit={handleSubmit}>
    <TextField name="email" />

    <div className="flex gap-2">
        <Button type="submit" loading={isSubmitting}>
            Submit
        </Button>
        <Button type="button" variant="outlined" onClick={onCancel}>
            Cancel
        </Button>
    </div>
</form>
```

### Full Width

```tsx
{
    /* Useful for mobile layouts or modal actions */
}
;<Button fullWidth variant="contained">
    Continue to Payment
</Button>
```

## Common Patterns

### Primary + Secondary Actions

```tsx
<div className="flex gap-2">
    <Button variant="contained" onClick={handleConfirm}>
        Confirm
    </Button>
    <Button variant="outlined" onClick={handleCancel}>
        Cancel
    </Button>
</div>
```

### Destructive Actions

```tsx
{
    /* Use outlined variant with red text for destructive actions */
}
;<Button
    variant="outlined"
    className="text-red-600 border-red-600 hover:bg-red-50"
    onClick={handleDelete}
>
    Delete Account
</Button>
```

### Async Operations with Feedback

```tsx
const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle'
)

const handleAction = async () => {
    setStatus('loading')
    try {
        await performAction()
        setStatus('success')
        setTimeout(() => setStatus('idle'), 2000)
    } catch (error) {
        setStatus('error')
    }
}

;<Button
    loading={status === 'loading'}
    disabled={status === 'success'}
    onClick={handleAction}
>
    {status === 'success' ? 'Saved!' : 'Save'}
</Button>
```

### Button Groups

```tsx
<div className="inline-flex rounded-lg overflow-hidden border">
    <Button variant="ghost" className="rounded-none">
        Option 1
    </Button>
    <Button variant="ghost" className="rounded-none border-x">
        Option 2
    </Button>
    <Button variant="ghost" className="rounded-none">
        Option 3
    </Button>
</div>
```

## Accessibility

The Button component follows WCAG 2.1 Level AA guidelines:

- **Keyboard Navigation**: Accessible via Tab key, activated with Enter or Space
- **Focus Visible**: Clear focus indicator for keyboard users
- **Disabled State**: Properly communicated to screen readers with `aria-disabled`
- **Loading State**: Loading state announced to screen readers
- **Color Contrast**: All variants meet WCAG contrast requirements
- **Touch Target**: Minimum 44×44px touch target size

### Screen Reader Announcements

```tsx
{
    /* Provide context for icon-only buttons */
}
;<Button aria-label="Delete item" variant="ghost">
    <DeleteIcon />
</Button>

{
    /* Loading state is automatically announced */
}
;<Button loading={true}>Save</Button>
{
    /* Screen reader hears: "Save, button, busy" */
}
```

## Styling and Theming

The Button uses CSS custom properties for theming:

```css
--foreground: Text color --background: Background color --primary: Primary brand
    color for contained variant --border: Border color for outlined variant
    --muted-foreground: Text color for text/ghost variants;
```

### Custom Colors

```tsx
{
    /* Override with Tailwind classes */
}
;<Button className="bg-green-600 hover:bg-green-700">Custom Color</Button>
```

## Best Practices

1. **Use Appropriate Variants**
    - Contained for primary actions
    - Outlined for secondary actions
    - Text/Ghost for tertiary actions

2. **Limit Primary Buttons**
    - Only one contained button per section
    - Multiple primary buttons confuse users

3. **Provide Loading Feedback**
    - Always show loading state for async operations
    - Disable button during loading

4. **Use Descriptive Labels**
    - Avoid generic labels like "Submit" or "Click Here"
    - Use action-oriented labels: "Create Account", "Save Changes"

5. **Icon Usage**
    - Icons should clarify, not clutter
    - Use familiar, recognizable icons
    - Provide aria-label for icon-only buttons

6. **Responsive Design**
    - Consider fullWidth for mobile layouts
    - Ensure buttons are not too wide on desktop

## Related Components

- **TextField** - Form inputs that often pair with submit buttons
- **Modal** - Dialogs with confirm/cancel buttons
- **Menu** - Dropdown menus triggered by buttons

## Examples in Codebase

See button usage in:

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Interactive examples
- [src/components/modal/modal.tsx](../src/components/modal/modal.tsx) - Close button implementation
