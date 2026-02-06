# Utility Components

Small, focused components for common UI patterns like badges, alerts, menus, and text utilities.

## Components in This Document

1. [Chip](#chip) - Compact labeled elements
2. [InfoBox](#infobox) - Alert and information messages
3. [Menu](#menu) - Dropdown action menu
4. [ReadMore](#readmore) - Expandable text content
5. [Tooltip](#tooltip) - Hover/focus hints
6. [Truncate](#truncate) - Text truncation with ellipsis

---

## Chip

**Location:** `src/components/chip/chip.tsx`

### Overview

Chip (or Badge/Tag) is a compact element used to display tags, categories, status indicators, or user selections. Often used in filters, tags lists, or to show removable selections.

### Common Use Cases

- **Tags and Categories**: Blog tags, product categories
- **Status Badges**: Active, Pending, Completed
- **Removable Filters**: Selected filter tags with close button
- **User Selections**: Multi-select chips
- **Metadata Display**: Author names, dates

### Typical Props

```typescript
interface ChipProps {
    /** Chip label */
    label: string

    /** Visual variant */
    variant?: 'filled' | 'outlined'

    /** Color scheme */
    color?: 'default' | 'primary' | 'success' | 'warning' | 'error'

    /** Size variant */
    size?: 'sm' | 'md' | 'lg'

    /** Click handler */
    onClick?: () => void

    /** Delete/remove handler (shows X button) */
    onDelete?: () => void

    /** Optional icon */
    icon?: React.ReactNode

    /** Disabled state */
    disabled?: boolean
}
```

### Example Usage

```tsx
import { Chip } from '@/components/chip/chip'

// Status badges
<Chip label="Active" color="success" />
<Chip label="Pending" color="warning" />
<Chip label="Failed" color="error" />

// Tags
<div className="flex gap-2">
    <Chip label="React" variant="outlined" />
    <Chip label="TypeScript" variant="outlined" />
    <Chip label="Tailwind" variant="outlined" />
</div>

// Removable chips
<Chip
    label="Marketing"
    onDelete={() => removeTag('marketing')}
/>

// Clickable chips
<Chip
    label="View Details"
    onClick={() => navigate('/details')}
    color="primary"
/>
```

### Common Patterns

```tsx
// Filter chips
export default function ProductFilters() {
    const [selectedFilters, setSelectedFilters] = useState([
        'electronics',
        'sale',
    ])

    const removeFilter = (filter: string) => {
        setSelectedFilters((filters) => filters.filter((f) => f !== filter))
    }

    return (
        <div className="flex flex-wrap gap-2">
            {selectedFilters.map((filter) => (
                <Chip
                    key={filter}
                    label={filter}
                    onDelete={() => removeFilter(filter)}
                    color="primary"
                />
            ))}
        </div>
    )
}

// Status indicator
const getStatusChip = (status: string) => {
    switch (status) {
        case 'completed':
            return <Chip label="Completed" color="success" size="sm" />
        case 'in_progress':
            return <Chip label="In Progress" color="warning" size="sm" />
        case 'pending':
            return <Chip label="Pending" color="default" size="sm" />
        default:
            return null
    }
}
```

---

## InfoBox

**Location:** `src/components/info-box/info-box.tsx`

### Overview

InfoBox displays highlighted messages for information, warnings, errors, or success states. Often used for alerts, notifications, form validation summaries, or status messages.

### Common Use Cases

- **Alert Messages**: Important announcements
- **Informational Banners**: Tips, hints, guidance
- **Form Validation**: Summary of errors
- **Status Notifications**: Success, warning, error feedback
- **Feature Announcements**: New features or updates

### Typical Props

```typescript
interface InfoBoxProps {
    /** Message type */
    variant?: 'info' | 'success' | 'warning' | 'error'

    /** Title text */
    title?: string

    /** Message content */
    children: React.ReactNode

    /** Dismissible with close button */
    onClose?: () => void

    /** Optional icon (auto-generated based on variant if not provided) */
    icon?: React.ReactNode

    /** Additional CSS classes */
    className?: string
}
```

### Example Usage

```tsx
import { InfoBox } from '@/components/info-box/info-box'

// Information message
<InfoBox variant="info" title="Did you know?">
    You can enable two-factor authentication in settings.
</InfoBox>

// Success message
<InfoBox variant="success" title="Success!">
    Your account has been created successfully.
</InfoBox>

// Warning
<InfoBox variant="warning" title="Warning">
    Your subscription expires in 3 days.
</InfoBox>

// Error
<InfoBox variant="error" title="Error">
    Failed to save changes. Please try again.
</InfoBox>

// Dismissible
<InfoBox
    variant="info"
    title="New Feature"
    onClose={() => setShowBanner(false)}
>
    Check out our new dashboard!
</InfoBox>
```

### Common Patterns

```tsx
// Form validation summary
export default function RegistrationForm() {
    const [errors, setErrors] = useState<string[]>([])

    const validate = () => {
        const newErrors = []
        if (!email) newErrors.push('Email is required')
        if (!password) newErrors.push('Password is required')
        if (password.length < 8)
            newErrors.push('Password must be at least 8 characters')
        setErrors(newErrors)
        return newErrors.length === 0
    }

    return (
        <form>
            {errors.length > 0 && (
                <InfoBox
                    variant="error"
                    title="Please fix the following errors:"
                >
                    <ul className="list-disc pl-5 space-y-1">
                        {errors.map((error, idx) => (
                            <li key={idx}>{error}</li>
                        ))}
                    </ul>
                </InfoBox>
            )}

            {/* Form fields */}
        </form>
    )
}

// Status notification
const [notification, setNotification] = useState<{
    variant: 'success' | 'error'
    message: string
} | null>(null)

const handleSave = async () => {
    try {
        await saveData()
        setNotification({ variant: 'success', message: 'Saved successfully!' })
        setTimeout(() => setNotification(null), 5000)
    } catch (error) {
        setNotification({ variant: 'error', message: 'Failed to save' })
    }
}

{
    notification && (
        <InfoBox
            variant={notification.variant}
            onClose={() => setNotification(null)}
        >
            {notification.message}
        </InfoBox>
    )
}
```

---

## Menu

**Location:** `src/components/menu/menu.tsx`

### Overview

Menu provides a dropdown list of actions or commands. Similar to Dropdown but focused on actions rather than form selection. Often triggered by a button or icon button.

### Common Use Cases

- **Context Menus**: Right-click or action button menus
- **Action Menus**: More options, settings
- **Dropdown Buttons**: Button with dropdown actions
- **Navigation Menus**: User profile menu, account menu

### Typical Props

```typescript
interface MenuItem {
    /** Unique identifier */
    id: string

    /** Display label */
    label: string

    /** Optional icon */
    icon?: React.ReactNode

    /** Click handler */
    onClick?: () => void

    /** Disables this item */
    disabled?: boolean

    /** Marks as dangerous/destructive action */
    destructive?: boolean

    /** Divider after this item */
    divider?: boolean
}

interface MenuProps {
    /** Menu items */
    items: MenuItem[]

    /** Trigger element (button) */
    trigger: React.ReactNode

    /** Menu alignment */
    align?: 'start' | 'end'

    /** Additional CSS classes */
    className?: string
}
```

### Example Usage

```tsx
import { Menu } from '@/components/menu/menu'
import { MoreVerticalIcon, EditIcon, DeleteIcon } from '@/icons'

// Action menu
<Menu
    trigger={
        <Button variant="ghost">
            <MoreVerticalIcon />
        </Button>
    }
    items={[
        {
            id: 'edit',
            label: 'Edit',
            icon: <EditIcon />,
            onClick: () => handleEdit()
        },
        {
            id: 'delete',
            label: 'Delete',
            icon: <DeleteIcon />,
            onClick: () => handleDelete(),
            destructive: true
        }
    ]}
/>

// User profile menu
<Menu
    trigger={
        <button className="flex items-center gap-2">
            <Avatar user={currentUser} />
            <span>{currentUser.name}</span>
        </button>
    }
    items={[
        { id: 'profile', label: 'Profile', onClick: () => navigate('/profile') },
        { id: 'settings', label: 'Settings', onClick: () => navigate('/settings') },
        { id: 'divider-1', label: '', divider: true },
        { id: 'logout', label: 'Logout', onClick: handleLogout }
    ]}
    align="end"
/>
```

### Common Patterns

```tsx
// Table row actions
export default function UserTable() {
    const getRowMenu = (user: User) => (
        <Menu
            trigger={
                <Button variant="ghost">
                    <MoreIcon />
                </Button>
            }
            items={[
                {
                    id: 'view',
                    label: 'View Details',
                    onClick: () => viewUser(user.id),
                },
                {
                    id: 'edit',
                    label: 'Edit',
                    onClick: () => editUser(user.id),
                },
                {
                    id: 'disable',
                    label: user.active ? 'Disable' : 'Enable',
                    onClick: () => toggleUser(user.id),
                },
                { id: 'div', label: '', divider: true },
                {
                    id: 'delete',
                    label: 'Delete',
                    onClick: () => deleteUser(user.id),
                    destructive: true,
                },
            ]}
        />
    )

    return (
        <table>
            {users.map((user) => (
                <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{getRowMenu(user)}</td>
                </tr>
            ))}
        </table>
    )
}
```

---

## ReadMore

**Location:** `src/components/read-more/read-more.tsx`

### Overview

ReadMore allows long text content to be initially truncated with a "Read more" button to expand it. Good for descriptions, articles, or any lengthy text that might clutter the UI.

### Common Use Cases

- **Long Descriptions**: Product descriptions, bios
- **Article Previews**: Blog post excerpts
- **Truncated Content**: Reviews, comments
- **FAQ Answers**: Expandable answer text

### Typical Props

```typescript
interface ReadMoreProps {
    /** Full text content */
    children: string

    /** Max characters before truncation */
    maxLength?: number

    /** "Read more" button text */
    expandText?: string

    /** "Read less" button text */
    collapseText?: string

    /** Default expanded state */
    defaultExpanded?: boolean
}
```

### Example Usage

```tsx
import { ReadMore } from '@/components/read-more/read-more'

// Product description
<ReadMore maxLength={200}>
    {product.description}
</ReadMore>

// Article preview
<article>
    <h2>{article.title}</h2>
    <ReadMore
        maxLength={300}
        expandText="Continue reading"
        collapseText="Show less"
    >
        {article.content}
    </ReadMore>
</article>

// Custom styling
<ReadMore
    maxLength={150}
    className="text-gray-700"
>
    {longText}
</ReadMore>
```

### Common Patterns

```tsx
// Product card with expandable description
export default function ProductCard({ product }: { product: Product }) {
    return (
        <div className="border rounded-lg p-4">
            <img src={product.image} alt={product.name} />
            <h3 className="font-bold">{product.name}</h3>
            <p className="text-sm text-gray-600">${product.price}</p>

            <ReadMore maxLength={100}>{product.description}</ReadMore>

            <Button className="mt-4" fullWidth>
                Add to Cart
            </Button>
        </div>
    )
}

// Reviews list
export default function ReviewsList({ reviews }: { reviews: Review[] }) {
    return (
        <div className="space-y-4">
            {reviews.map((review) => (
                <div key={review.id} className="border-b pb-4">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">{review.author}</span>
                        <span className="text-yellow-500">
                            {'⭐'.repeat(review.rating)}
                        </span>
                    </div>

                    <ReadMore maxLength={200} defaultExpanded={review.helpful}>
                        {review.text}
                    </ReadMore>
                </div>
            ))}
        </div>
    )
}
```

---

## Tooltip

**Location:** `src/components/tooltip/tooltip.tsx`

### Overview

Tooltip displays informative text when hovering over or focusing an element. Used for providing additional context, explaining icons, or showing full text for truncated content.

### Common Use Cases

- **Icon Button Labels**: What the button does
- **Help Text**: Additional information
- **Truncated Text Preview**: Show full text on hover
- **Additional Context**: Explain abbreviations, terms
- **Keyboard Shortcuts**: Display shortcut keys

### Typical Props

```typescript
interface TooltipProps {
    /** Tooltip content */
    content: React.ReactNode

    /** Element that triggers the tooltip */
    children: React.ReactElement

    /** Placement position */
    placement?: 'top' | 'bottom' | 'left' | 'right'

    /** Delay before showing (ms) */
    delay?: number

    /** Disable tooltip */
    disabled?: boolean
}
```

### Example Usage

```tsx
import { Tooltip } from '@/components/tooltip/tooltip'

// Icon button with tooltip
<Tooltip content="Delete item">
    <Button variant="ghost">
        <DeleteIcon />
    </Button>
</Tooltip>

// Help text
<Tooltip content="Your password must be at least 8 characters long">
    <span className="text-blue-500 cursor-help">?</span>
</Tooltip>

// Truncated text
<Tooltip content={fullText}>
    <p className="truncate">{longText}</p>
</Tooltip>

// With keyboard shortcut
<Tooltip content={
    <div>
        <div>Save</div>
        <div className="text-xs text-gray-400">Ctrl+S</div>
    </div>
}>
    <Button>
        <SaveIcon />
    </Button>
</Tooltip>
```

### Common Patterns

```tsx
// Icon toolbar
export default function Toolbar() {
    return (
        <div className="flex gap-1">
            <Tooltip content="Bold (Ctrl+B)" placement="bottom">
                <Button variant="ghost">
                    <BoldIcon />
                </Button>
            </Tooltip>

            <Tooltip content="Italic (Ctrl+I)" placement="bottom">
                <Button variant="ghost">
                    <ItalicIcon />
                </Button>
            </Tooltip>

            <Tooltip content="Underline (Ctrl+U)" placement="bottom">
                <Button variant="ghost">
                    <UnderlineIcon />
                </Button>
            </Tooltip>
        </div>
    )
}

// Information icon
export default function FormField() {
    return (
        <div className="flex items-center gap-2">
            <label>API Key</label>
            <Tooltip
                content="You can generate an API key in your account settings"
                placement="right"
            >
                <InfoIcon className="text-gray-400 cursor-help" />
            </Tooltip>
        </div>
    )
}

// Disabled state with explanation
;<Tooltip
    content="Save feature is disabled in view-only mode"
    disabled={!isViewOnly}
>
    <Button disabled={isViewOnly}>Save</Button>
</Tooltip>
```

---

## Truncate

**Location:** `src/components/truncate/truncate.tsx`

### Overview

Truncate component handles text truncation with ellipsis, optionally making it expandable. Similar to ReadMore but more focused on single lines or specific line counts.

### Common Use Cases

- **Long Text Preview**: File names, titles
- **Table Cell Content**: Prevent table overflow
- **List Items**: Product names in lists
- **Card Titles**: Keep cards uniform height
- **Breadcrumbs**: Long path names

### Typical Props

```typescript
interface TruncateProps {
    /** Text to truncate */
    children: string

    /** Maximum number of lines before truncating */
    lines?: number

    /** Make text expandable on click */
    expandable?: boolean

    /** Show full text in tooltip on hover */
    showTooltip?: boolean

    /** Additional CSS classes */
    className?: string
}
```

### Example Usage

```tsx
import { Truncate } from '@/components/truncate/truncate'

// Single line truncation
<Truncate lines={1}>
    {longFileName}
</Truncate>

// Multi-line truncation
<Truncate lines={3} showTooltip>
    {productDescription}
</Truncate>

// Expandable truncation
<Truncate lines={2} expandable>
    {article.summary}
</Truncate>

// In a table
<table>
    <tbody>
        {items.map(item => (
            <tr key={item.id}>
                <td>
                    <Truncate lines={1} showTooltip>
                        {item.description}
                    </Truncate>
                </td>
            </tr>
        ))}
    </tbody>
</table>
```

### Common Patterns

```tsx
// Product card with truncated title
export default function ProductCard({ product }: { product: Product }) {
    return (
        <div className="w-64 border rounded-lg p-4">
            <img src={product.image} className="w-full h-48 object-cover" />

            <Truncate lines={2} showTooltip className="font-bold mt-2">
                {product.name}
            </Truncate>

            <Truncate
                lines={3}
                expandable
                className="text-sm text-gray-600 mt-1"
            >
                {product.description}
            </Truncate>

            <div className="mt-4">
                <span className="text-lg font-bold">${product.price}</span>
            </div>
        </div>
    )
}

// Breadcrumb with truncated paths
export default function Breadcrumbs({ path }: { path: string[] }) {
    return (
        <div className="flex items-center gap-2">
            {path.map((segment, idx) => (
                <React.Fragment key={idx}>
                    {idx > 0 && <span>/</span>}
                    <Truncate lines={1} showTooltip className="max-w-xs">
                        {segment}
                    </Truncate>
                </React.Fragment>
            ))}
        </div>
    )
}
```

---

## Common Usage Patterns

### Notification System

```tsx
interface Notification {
    id: string
    type: 'info' | 'success' | 'warning' | 'error'
    message: string
}

export default function NotificationManager() {
    const [notifications, setNotifications] = useState<Notification[]>([])

    const addNotification = (notification: Omit<Notification, 'id'>) => {
        const id = Date.now().toString()
        setNotifications((prev) => [...prev, { ...notification, id }])

        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            removeNotification(id)
        }, 5000)
    }

    const removeNotification = (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
    }

    return (
        <div className="fixed top-4 right-4 space-y-2 z-50">
            {notifications.map((notif) => (
                <InfoBox
                    key={notif.id}
                    variant={notif.type}
                    onClose={() => removeNotification(notif.id)}
                >
                    {notif.message}
                </InfoBox>
            ))}
        </div>
    )
}
```

### Tag Manager

```tsx
export default function TagManager() {
    const [tags, setTags] = useState(['react', 'typescript', 'tailwind'])
    const [newTag, setNewTag] = useState('')

    const addTag = () => {
        if (newTag && !tags.includes(newTag)) {
            setTags([...tags, newTag])
            setNewTag('')
        }
    }

    const removeTag = (tag: string) => {
        setTags(tags.filter((t) => t !== tag))
    }

    return (
        <div>
            <div className="flex gap-2 mb-4">
                <TextField
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tag"
                />
                <Button onClick={addTag}>Add</Button>
            </div>

            <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                    <Chip
                        key={tag}
                        label={tag}
                        onDelete={() => removeTag(tag)}
                        color="primary"
                    />
                ))}
            </div>
        </div>
    )
}
```

### Toolbar with Tooltips

```tsx
export default function EditorToolbar() {
    return (
        <div className="flex gap-1 p-2 border-b">
            <Tooltip content="Bold (Ctrl+B)">
                <Button variant="ghost" onClick={handleBold}>
                    <BoldIcon />
                </Button>
            </Tooltip>

            <Tooltip content="Italic (Ctrl+I)">
                <Button variant="ghost" onClick={handleItalic}>
                    <ItalicIcon />
                </Button>
            </Tooltip>

            <Tooltip content="Underline (Ctrl+U)">
                <Button variant="ghost" onClick={handleUnderline}>
                    <UnderlineIcon />
                </Button>
            </Tooltip>

            <div className="border-l mx-2" />

            <Tooltip content="Align Left">
                <Button variant="ghost" onClick={handleAlignLeft}>
                    <AlignLeftIcon />
                </Button>
            </Tooltip>

            <Tooltip content="Align Center">
                <Button variant="ghost" onClick={handleAlignCenter}>
                    <AlignCenterIcon />
                </Button>
            </Tooltip>
        </div>
    )
}
```

## Accessibility

All utility components follow WCAG 2.1 Level AA guidelines:

- **Keyboard Access**: All interactive elements are keyboard accessible
- **Screen Readers**: Proper ARIA labels and descriptions
- **Focus Indicators**: Clear visual focus for keyboard users
- **Color Independence**: Not relying solely on color for information
- **Tooltips**: Only for supplementary information, not critical content

## Best Practices

1. **Chip**: Use consistent colors for status, keep labels short
2. **InfoBox**: Don't overuse, reserve for important messages
3. **Menu**: Keep menu items to 3-8, use dividers to group related items
4. **ReadMore**: Set appropriate maxLength based on context
5. **Tooltip**: Keep content brief, don't put critical info in tooltips
6. **Truncate**: Always provide way to see full content (tooltip or expandable)

## Related Components

- **Button** - Often used as triggers for menus
- **Modal** - Alternative to large info boxes for important messages

## Examples in Codebase

- [src/pages/component-test.tsx](../src/pages/component-test.tsx) - Interactive examples
- [src/components/sidebar/sidebar.tsx](../src/components/sidebar/sidebar.tsx) - Uses tooltips for collapsed items
