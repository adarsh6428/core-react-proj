---
name: generate-component
description: Scaffold a new React component with stories and barrel export. Use when creating new components.
disable-model-invocation: true
user-invocable: true
argument-hint: [ComponentName]
---

# Generate Component

Scaffolds a new React component following project conventions.

## Usage

```
/generate-component ComponentName
/generate-component ComponentName --with-hook
/generate-component ComponentName --minimal
```

---

## Workflow

### Step 1: Validate Input

**Check component name:**

| Condition                                      | Action                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------- |
| No name provided                               | Ask: "What should the component be called?"                            |
| Name has invalid characters                    | STOP: "Component names must be alphanumeric. Got: {name}"              |
| Name is lowercase                              | Auto-convert to PascalCase, inform user                                |
| Name is reserved word (`Switch`, `Map`, `Set`) | WARN: "'{name}' conflicts with JS built-in. Consider: {name}Component" |
| Name > 50 characters                           | WARN: "Name is long. Proceed? (y/n)"                                   |

**Reserved words to check:** `Switch`, `Map`, `Set`, `Object`, `Array`, `Function`, `Error`, `Date`, `Number`, `String`, `Boolean`, `Symbol`, `Promise`, `Proxy`, `Reflect`

### Step 2: Check for Conflicts

```bash
# Check if component directory exists
ls src/components/{kebab-name}/

# Check if name exists in component index
grep -i "{ComponentName}" src/components/index.ts
```

| Condition                               | Action                                                        |
| --------------------------------------- | ------------------------------------------------------------- |
| Directory exists with component         | STOP - Ask: "Component exists. Overwrite / Rename / Cancel?"  |
| Directory exists, empty or no component | Ask: "Directory exists. Use it? (y/n)"                        |
| Similar name exists                     | WARN: "Similar component '{similar}' exists. Continue? (y/n)" |
| Export conflict in index                | Show conflict, ask how to resolve                             |

### Step 3: Environment Check

```bash
# Verify React project
test -f package.json && grep -q "react" package.json

# Check for Storybook
test -d .storybook || grep -q "@storybook" package.json

# Check for TypeScript
test -f tsconfig.json
```

| Condition            | Action                                                                  |
| -------------------- | ----------------------------------------------------------------------- |
| No `src/components/` | Ask: "Components directory not found. Create at src/components/? (y/n)" |
| No Storybook         | WARN: "Storybook not detected. Skipping story file."                    |
| No TypeScript        | Generate `.jsx` files instead of `.tsx`                                 |

### Step 4: Gather Requirements

Ask user (if not obvious from context):

1. **Does this component need variants?** (e.g., primary/secondary/ghost)
2. **Does this component need sizes?** (e.g., sm/md/lg)
3. **What HTML element does it wrap?** (button, input, div, etc.)
4. **Does it need controlled/uncontrolled state?**

### Step 5: Generate Files

Create the following structure:

```
src/components/{kebab-name}/
├── {kebab-name}.tsx
├── {kebab-name}.stories.tsx
└── index.ts
```

---

## Templates

### Component File: `{kebab-name}.tsx`

```typescript
import type { {BaseElement}HTMLAttributes } from 'react'

// ============================================================================
// Constants
// ============================================================================

export const {COMPONENT}_VARIANTS = ['primary', 'secondary', 'ghost'] as const
export type {Component}Variant = (typeof {COMPONENT}_VARIANTS)[number]

export const {COMPONENT}_SIZES = ['sm', 'md', 'lg'] as const
export type {Component}Size = (typeof {COMPONENT}_SIZES)[number]

// ============================================================================
// Types
// ============================================================================

export interface {Component}Props
    extends Omit<{BaseElement}HTMLAttributes<HTML{BaseElement}Element>, 'type' | 'size'> {
    /** Visual style variant */
    variant?: {Component}Variant
    /** Size of the component */
    size?: {Component}Size
    /** Disables the component */
    disabled?: boolean
    /** Additional CSS classes */
    className?: string
}

// ============================================================================
// Styles
// ============================================================================

const baseClasses = [
    'inline-flex items-center justify-center',
    'font-medium',
    'rounded-[var(--radius-md)]',
    'motion-safe:transition-colors motion-safe:duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]',
    'disabled:opacity-50 disabled:cursor-not-allowed',
].join(' ')

const variantClasses: Record<{Component}Variant, string> = {
    primary: 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary)]/90',
    secondary: 'bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--surface-elevated)]',
    ghost: 'text-[var(--foreground)] hover:bg-[var(--surface)]',
}

const sizeClasses: Record<{Component}Size, string> = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-base',
    lg: 'h-12 px-6 text-lg',
}

// ============================================================================
// Component
// ============================================================================

export function {Component}({
    variant = 'primary',
    size = 'md',
    disabled = false,
    className,
    children,
    ...props
}: {Component}Props) {
    const classes = [
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className,
    ].filter(Boolean).join(' ')

    return (
        <{baseElement}
            className={classes}
            disabled={disabled}
            {...props}
        >
            {children}
        </{baseElement}>
    )
}
```

### Story File: `{kebab-name}.stories.tsx`

```typescript
import type { Meta, StoryObj } from '@storybook/react-vite'

import {
    {Component},
    {COMPONENT}_SIZES,
    {COMPONENT}_VARIANTS,
} from './{kebab-name}'

// ============================================================================
// Meta
// ============================================================================

const meta = {
    title: 'Components/{Component}',
    component: {Component},
    tags: ['autodocs'],
    argTypes: {
        variant: {
            control: 'select',
            options: [...{COMPONENT}_VARIANTS],
            description: 'Visual style variant',
        },
        size: {
            control: 'select',
            options: [...{COMPONENT}_SIZES],
            description: 'Size of the component',
        },
        disabled: {
            control: 'boolean',
            description: 'Disables the component',
        },
        children: {
            control: 'text',
            description: 'Content',
        },
    },
    args: {
        children: '{Component}',
        variant: 'primary',
        size: 'md',
        disabled: false,
    },
} satisfies Meta<typeof {Component}>

export default meta
type Story = StoryObj<typeof meta>

// ============================================================================
// Stories
// ============================================================================

export const Default: Story = {}

export const Disabled: Story = {
    args: {
        disabled: true,
    },
}

export const AllVariants: Story = {
    render: (args) => (
        <div className="flex flex-wrap gap-4">
            {{COMPONENT}_VARIANTS.map((variant) => (
                <{Component} key={variant} {...args} variant={variant}>
                    {variant}
                </{Component}>
            ))}
        </div>
    ),
}

export const AllSizes: Story = {
    render: (args) => (
        <div className="flex flex-wrap items-center gap-4">
            {{COMPONENT}_SIZES.map((size) => (
                <{Component} key={size} {...args} size={size}>
                    {size}
                </{Component}>
            ))}
        </div>
    ),
}
```

### Index File: `index.ts`

```typescript
export { {Component} } from './{kebab-name}'
export type {
    {Component}Props,
    {Component}Size,
    {Component}Variant,
} from './{kebab-name}'
export { {COMPONENT}_SIZES, {COMPONENT}_VARIANTS } from './{kebab-name}'
```

---

## Step 6: Update Component Index

Add to `src/components/index.ts`:

```typescript
export * from './{kebab-name}'
```

---

## Step 7: Verify

Run checks:

```bash
# TypeScript compilation
npx tsc --noEmit

# ESLint
npx eslint src/components/{kebab-name}/

# Storybook (if available)
npm run storybook -- --smoke-test
```

---

## Template Variables

| Variable        | Description       | Example                  |
| --------------- | ----------------- | ------------------------ |
| `{Component}`   | PascalCase name   | `Button`, `TextField`    |
| `{component}`   | camelCase name    | `button`, `textField`    |
| `{kebab-name}`  | kebab-case name   | `button`, `text-field`   |
| `{COMPONENT}`   | UPPER_SNAKE_CASE  | `BUTTON`, `TEXT_FIELD`   |
| `{BaseElement}` | HTML element type | `Button`, `Input`, `Div` |
| `{baseElement}` | HTML tag          | `button`, `input`, `div` |

---

## Flags

| Flag          | Effect                                     |
| ------------- | ------------------------------------------ |
| `--minimal`   | Skip variants/sizes, create bare component |
| `--with-hook` | Also create a `use-{kebab-name}.ts` hook   |
| `--no-story`  | Skip Storybook story file                  |
| `--dry-run`   | Preview files without creating             |

---

## Error Handling

### On Failure

1. **Log** what was attempted
2. **Rollback** any partially created files
3. **Report** specific error
4. **Suggest** fix

### Rollback Procedure

If any file creation fails:

```bash
# Remove partially created directory
rm -rf src/components/{kebab-name}/

# Revert index.ts changes
git checkout src/components/index.ts
```

---

## Edge Cases

| Scenario                         | Handling                                      |
| -------------------------------- | --------------------------------------------- |
| Name collision with HTML element | WARN: "Consider suffixing with 'Component'"   |
| Component with complex state     | Suggest creating companion hook               |
| Form component (input/select)    | Ensure proper controlled/uncontrolled support |
| Compound component (Tabs.Tab)    | Use subcomponent pattern                      |
| Component needs context          | Create context file alongside                 |

---

## Example Usage

**Basic component:**

```
/generate-component Card
```

Creates:

- `src/components/card/card.tsx`
- `src/components/card/card.stories.tsx`
- `src/components/card/index.ts`
- Updates `src/components/index.ts`

**Component with hook:**

```
/generate-component Carousel --with-hook
```

Also creates:

- `src/hooks/use-carousel.ts`
- Updates `src/hooks/index.ts`

**Minimal component:**

```
/generate-component Divider --minimal
```

Creates simple component without variants/sizes.
