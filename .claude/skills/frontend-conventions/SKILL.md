---
name: frontend-conventions
description: Frontend development standards for React/TypeScript projects. Use when writing components, styling, hooks, or any frontend code. Reference for naming, structure, patterns.
disable-model-invocation: false
user-invocable: false
---

# Frontend Conventions

Universal best practices for React/TypeScript frontend development.

---

## 1. Naming Conventions

| Item             | Convention                    | Example                           |
| ---------------- | ----------------------------- | --------------------------------- |
| Component        | PascalCase                    | `Button`, `TextField`, `UserCard` |
| File (component) | kebab-case or match component | `button.tsx` or `Button.tsx`      |
| Props Interface  | `{Component}Props`            | `ButtonProps`, `ModalProps`       |
| Types            | PascalCase                    | `ButtonVariant`, `UserRole`       |
| Constants        | UPPER_SNAKE_CASE              | `API_URL`, `MAX_RETRIES`          |
| Hooks            | camelCase with `use` prefix   | `useState`, `useAuth`             |
| Event handlers   | `handle` or `on` prefix       | `handleClick`, `onSubmit`         |
| Boolean props    | `is`, `has`, `should` prefix  | `isLoading`, `hasError`           |
| Utilities        | camelCase                     | `formatDate`, `parseQuery`        |

---

## 2. Component Patterns

### Functional Components

Always use functional components with hooks:

```typescript
// ✅ Good
export function Button({ children, onClick }: ButtonProps) {
    return <button onClick={onClick}>{children}</button>
}

// ❌ Avoid class components
class Button extends React.Component { ... }
```

### Props Interface

```typescript
export interface ButtonProps {
    /** Button content */
    children: React.ReactNode
    /** Click handler */
    onClick?: () => void
    /** Disables interaction */
    disabled?: boolean
}
```

**Best Practices:**

- Use JSDoc comments for documentation
- Make props optional with sensible defaults
- Extend native HTML attributes when wrapping elements:
    ```typescript
    interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
        variant?: 'primary' | 'secondary'
    }
    ```

### Defining Variants/Options

```typescript
// ✅ Prefer const arrays with derived types
export const BUTTON_VARIANTS = ['primary', 'secondary', 'ghost'] as const
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number]

// ❌ Avoid enums (less flexible)
enum ButtonVariant {
    Primary,
    Secondary,
    Ghost,
}
```

### Default Props

```typescript
// ✅ Default in destructuring
function Button({ variant = 'primary', size = 'md' }: ButtonProps) {}

// ❌ Avoid defaultProps (deprecated pattern)
Button.defaultProps = { variant: 'primary' }
```

---

## 3. TypeScript

### Strict Mode

Enable in `tsconfig.json`:

```json
{
    "compilerOptions": {
        "strict": true,
        "noUnusedLocals": true,
        "noUnusedParameters": true
    }
}
```

### Type vs Interface

| Use         | For                                                  |
| ----------- | ---------------------------------------------------- |
| `interface` | Object shapes, component props, extendable contracts |
| `type`      | Unions, intersections, derived types, aliases        |

```typescript
// Interface for props (extendable)
interface ButtonProps {
    variant?: ButtonVariant
}

// Type for unions
type ButtonVariant = 'primary' | 'secondary' | 'ghost'

// Type for derived types
type ButtonSize = (typeof SIZES)[number]
```

### Avoid `any`

```typescript
// ❌ Avoid
const data: any = fetchData()

// ✅ Use unknown and narrow
const data: unknown = fetchData()
if (isUser(data)) {
    console.log(data.name)
}

// ✅ Or define proper types
interface User {
    name: string
}
const data: User = fetchData()
```

### Event Handlers

```typescript
// ✅ Properly typed
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
}

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
}

const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter') {
    }
}
```

---

## 4. File Organization

### Component Structure (choose one)

**Option A: Flat structure**

```
src/components/
├── Button.tsx
├── Button.test.tsx
├── Modal.tsx
└── Modal.test.tsx
```

**Option B: Folder per component**

```
src/components/
├── button/
│   ├── button.tsx
│   ├── button.test.tsx
│   └── index.ts
├── modal/
│   ├── modal.tsx
│   └── index.ts
└── index.ts          # Barrel export
```

### Barrel Exports

```typescript
// src/components/index.ts
export { Button } from './button'
export type { ButtonProps } from './button'
export { Modal } from './modal'
```

### Import Order

1. React/framework imports
2. External packages (npm)
3. Internal absolute imports (`@/`, `~/`)
4. Relative imports (`./`, `../`)

```typescript
import { useState, useEffect } from 'react'

import { format } from 'date-fns'
import clsx from 'clsx'

import { useAuth } from '@/hooks'
import { Button } from '@/components'

import { helper } from './utils'
import styles from './styles.module.css'
```

---

## 5. Hooks

### Custom Hook Patterns

```typescript
// ✅ Return tuple for simple state
function useToggle(initial = false): [boolean, () => void] {
    const [value, setValue] = useState(initial)
    const toggle = useCallback(() => setValue((v) => !v), [])
    return [value, toggle]
}

// ✅ Return object for complex state
function useForm<T>(initial: T) {
    const [values, setValues] = useState(initial)
    const [errors, setErrors] = useState<Partial<T>>({})

    return {
        values,
        errors,
        setValues,
        setErrors,
        reset: () => setValues(initial),
    }
}
```

### Hook Rules

- [ ] Only call at top level (not in conditions/loops)
- [ ] Only call in React functions (components/hooks)
- [ ] Name starts with `use`
- [ ] Extract reusable logic into custom hooks

### Common Hooks

| Hook          | Purpose                        |
| ------------- | ------------------------------ |
| `useState`    | Local component state          |
| `useEffect`   | Side effects, subscriptions    |
| `useCallback` | Memoize functions              |
| `useMemo`     | Memoize expensive computations |
| `useRef`      | DOM refs, mutable values       |
| `useContext`  | Consume context                |
| `useReducer`  | Complex state logic            |

---

## 6. Styling (Universal Principles)

### Class Composition

```typescript
// ✅ Conditional classes
const className = [
    'base-class',
    variant === 'primary' && 'primary-class',
    disabled && 'disabled-class',
    customClassName,
]
    .filter(Boolean)
    .join(' ')

// ✅ Or use clsx/classnames library
import clsx from 'clsx'
const className = clsx('base', { active: isActive }, customClassName)
```

### Style Mapping

```typescript
const variantStyles: Record<Variant, string> = {
    primary: 'bg-blue-500 text-white',
    secondary: 'bg-gray-200 text-gray-800',
    ghost: 'bg-transparent text-gray-600',
}
```

### Avoid Inline Styles

```typescript
// ❌ Avoid
<div style={{ marginTop: 20, color: 'red' }}>

// ✅ Use classes or CSS-in-JS
<div className="mt-5 text-red-500">
<div className={styles.container}>
```

---

## 7. Accessibility

### Essential ARIA

| Attribute          | Use Case                                 |
| ------------------ | ---------------------------------------- |
| `aria-label`       | Label for icon buttons, no visible text  |
| `aria-labelledby`  | Reference visible label element          |
| `aria-describedby` | Additional description (errors, hints)   |
| `aria-expanded`    | Expandable content (accordion, dropdown) |
| `aria-pressed`     | Toggle buttons                           |
| `aria-invalid`     | Form validation state                    |
| `aria-hidden`      | Decorative elements                      |

### Keyboard Navigation

- All interactive elements focusable via Tab
- Enter/Space activates buttons
- Escape closes modals/dropdowns
- Arrow keys for menus, tabs, radio groups

### Semantic HTML

```typescript
// ✅ Use semantic elements
<button onClick={handleClick}>Click me</button>
<nav><ul><li><a href="/">Home</a></li></ul></nav>
<main><article><h1>Title</h1></article></main>

// ❌ Avoid divs for everything
<div onClick={handleClick}>Click me</div>
<div className="nav"><div className="link">Home</div></div>
```

### Focus Management

```typescript
// ✅ Visible focus states
:focus-visible {
    outline: 2px solid blue;
    outline-offset: 2px;
}

// ❌ Never remove focus without replacement
:focus { outline: none; }
```

---

## 8. Error Handling

### Error Boundaries

```typescript
class ErrorBoundary extends React.Component<Props, State> {
    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error }
    }

    render() {
        if (this.state.hasError) {
            return <ErrorFallback error={this.state.error} />
        }
        return this.props.children
    }
}
```

### Form Errors

```typescript
interface FieldProps {
    error?: string
}

function TextField({ error, ...props }: FieldProps) {
    const errorId = useId()

    return (
        <div>
            <input
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                {...props}
            />
            {error && <span id={errorId} role="alert">{error}</span>}
        </div>
    )
}
```

### Async Error Handling

```typescript
// ✅ Handle loading/error states
const [data, setData] = useState<Data | null>(null)
const [error, setError] = useState<Error | null>(null)
const [loading, setLoading] = useState(false)

useEffect(() => {
    setLoading(true)
    fetchData()
        .then(setData)
        .catch(setError)
        .finally(() => setLoading(false))
}, [])
```

---

## 9. Performance

### Memoization

```typescript
// ✅ Memoize expensive computations
const sortedItems = useMemo(
    () => items.sort((a, b) => a.name.localeCompare(b.name)),
    [items]
)

// ✅ Memoize callbacks passed to children
const handleClick = useCallback(() => {
    doSomething(id)
}, [id])

// ✅ Memoize components with React.memo
const ExpensiveComponent = React.memo(function ExpensiveComponent({ data }) {
    return <div>{/* expensive render */}</div>
})
```

### When NOT to Memoize

- Simple computations
- Primitive values
- Components that always re-render anyway
- When profiling shows no benefit

### Lazy Loading

```typescript
// ✅ Code split routes/heavy components
const Dashboard = React.lazy(() => import('./pages/Dashboard'))

function App() {
    return (
        <Suspense fallback={<Loading />}>
            <Dashboard />
        </Suspense>
    )
}
```

---

## 10. DOs & DON'Ts

### DOs ✅

**Components**

- [ ] Use functional components with hooks
- [ ] Define explicit TypeScript interfaces for props
- [ ] Use descriptive, PascalCase component names
- [ ] Keep components focused (single responsibility)
- [ ] Extract reusable logic into custom hooks

**TypeScript**

- [ ] Enable strict mode
- [ ] Use `interface` for props, `type` for unions
- [ ] Add JSDoc comments for public APIs
- [ ] Properly type event handlers

**Accessibility**

- [ ] Use semantic HTML elements
- [ ] Add ARIA attributes where needed
- [ ] Ensure keyboard navigation works
- [ ] Maintain visible focus states

**Code Quality**

- [ ] Follow consistent naming conventions
- [ ] Organize imports logically
- [ ] Handle loading and error states
- [ ] Test critical functionality

---

### DON'Ts ❌

**Components**

- [ ] Don't use class components (legacy)
- [ ] Don't use `any` type
- [ ] Don't create god components (>300 lines)
- [ ] Don't mutate props or state directly

**TypeScript**

- [ ] Don't use `@ts-ignore` without justification
- [ ] Don't leave unused imports/variables
- [ ] Don't use `enum` (prefer `as const`)

**Accessibility**

- [ ] Don't use `div` for clickable elements
- [ ] Don't remove focus outlines without replacement
- [ ] Don't rely only on color for information

**Performance**

- [ ] Don't memoize everything blindly
- [ ] Don't create functions inside render without need
- [ ] Don't fetch data without loading states

---

## 11. Common Mistakes

| Mistake                     | Better Approach                        |
| --------------------------- | -------------------------------------- |
| Using `enum`                | Use `as const` array with derived type |
| `div` with `onClick`        | Use `button` element                   |
| Inline object/array in deps | Memoize or move outside component      |
| Prop drilling >3 levels     | Use context or composition             |
| Giant switch statements     | Use `Record<Type, Value>` mapping      |
| Magic strings/numbers       | Define as named constants              |
| Nested ternaries            | Use early returns or helper functions  |
| Catching errors silently    | Log or display error to user           |

---

## 12. Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│                    NAMING CONVENTIONS                        │
├─────────────────────────────────────────────────────────────┤
│  Components    PascalCase       Button, UserCard            │
│  Props         {Name}Props      ButtonProps                 │
│  Hooks         use{Name}        useAuth, useToggle          │
│  Constants     UPPER_SNAKE      API_URL, MAX_ITEMS          │
│  Handlers      handle{Event}    handleClick, handleSubmit   │
│  Booleans      is/has/should    isLoading, hasError         │
├─────────────────────────────────────────────────────────────┤
│                    TYPE PATTERNS                             │
├─────────────────────────────────────────────────────────────┤
│  const OPTIONS = ['a', 'b'] as const                        │
│  type Option = (typeof OPTIONS)[number]  // 'a' | 'b'       │
│                                                             │
│  interface Props extends HTMLAttributes<HTMLElement> { }    │
│  type Variant = 'primary' | 'secondary'                     │
├─────────────────────────────────────────────────────────────┤
│                    ARIA ESSENTIALS                           │
├─────────────────────────────────────────────────────────────┤
│  Labels:   aria-label, aria-labelledby                      │
│  Errors:   aria-describedby, aria-invalid                   │
│  State:    aria-expanded, aria-pressed, aria-selected       │
│  Hide:     aria-hidden="true" (decorative only)             │
└─────────────────────────────────────────────────────────────┘
```
