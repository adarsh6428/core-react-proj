# Component Library — Architecture & Implementation Plan

> React 19 · TypeScript 5.9 · Tailwind CSS 4 · Storybook 10

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Architecture Decisions](#2-architecture-decisions)
3. [Theming System](#3-theming-system)
4. [Accessibility Contract](#4-accessibility-contract)
5. [Performance Strategy](#5-performance-strategy)
6. [Component Catalog](#6-component-catalog)
7. [Component Specifications](#7-component-specifications)
8. [File & Export Conventions](#8-file--export-conventions)
9. [Testing & Quality Gates](#9-testing--quality-gates)
10. [Implementation Order](#10-implementation-order)
11. [Core / Client Layer Architecture](#11-core--client-layer-architecture)

---

## 1. Design Philosophy

### Principles (in priority order)

1. **Accessible by default** — Every component meets WCAG 2.2 AA. Accessibility is not an afterthought; it is the foundation. Screen reader support, keyboard navigation, and focus management are first-class requirements.
2. **Composable, not configurable** — Prefer composition over props-explosion. A `TextField` with a `type` prop is fine; a `TextField` with 40 boolean flags is not. Compound component patterns where it makes sense (Accordion, Tabs, Menu).
3. **Performance as a constraint** — No unnecessary re-renders. Memoize expensive computations, stabilize callbacks, and virtualize long lists. Every component should work smoothly at 60fps even on mid-range devices.
4. **Minimal API surface** — Expose what's needed, nothing more. Extend native HTML element attributes where possible so consumers get familiar APIs for free.
5. **Theme-aware, not theme-dependent** — Components consume CSS custom properties from the existing theme system. They never hard-code colors.

### What We Are NOT Building

- Not a headless library (we own the styles).
- Not a design system doc site (Storybook covers this).
- Not abstracting Tailwind away — we use it directly and intentionally.

---

## 2. Architecture Decisions

### 2.1 No External Component Primitives

We will **not** pull in Radix, Headless UI, React Aria, or similar. Rationale:

- The component set is scoped and known upfront.
- We need full control over DOM structure, event handling, and styling.
- Avoiding dependency churn — these libraries update frequently and force migrations.
- Better understanding of the internals aids debugging and customization.

> **Trade-off acknowledged**: This means we own the accessibility implementation for complex widgets (Combobox, DatePicker, Modal). This is more work but gives us precision control.

### 2.2 Compound Components (Deferred)

Components like Accordion, Tabs, Menu, and Radio have multi-part structures that benefit from a compound component pattern. **The compound pattern API will be defined later** — for the initial implementation, these components will use a flat props-based API (e.g., passing `items` as config arrays).

Once the flat versions are stable and usage patterns are clear, we will revisit and define the compound component API (context-based `Component.Sub` pattern) as a separate effort.

### 2.3 Prop Design Rules

| Rule                                               | Example                                                        |
| -------------------------------------------------- | -------------------------------------------------------------- |
| Extend the native element's attributes             | `InputHTMLAttributes<HTMLInputElement>`                        |
| Variant props use string unions, not booleans      | `variant: 'contained' \| 'outlined'`, not `outlined?: boolean` |
| Size follows `sm \| md \| lg` convention           | Matches existing Button                                        |
| `className` always accepted and merged last        | Consumer can override any style                                |
| `ref` accepted as a prop                           | React 19 passes ref as a regular prop — no `forwardRef` needed |
| No `style` prop unless there's a dynamic dimension | Tailwind handles everything else                               |

### 2.4 Controlled & Uncontrolled

Every form component supports **both** controlled and uncontrolled modes:

- If `value` + `onChange` are provided → controlled.
- If only `defaultValue` is provided (or nothing) → uncontrolled with internal state.
- Use a `useControllable` hook to unify this logic.

---

## 3. Theming System

### Current State (already implemented)

- CSS custom properties defined in `src/index.css` using OKLch.
- Light/dark toggle via `.dark` class on `<html>`.
- `ThemeProvider` context with `useTheme()` hook.

### Extensions Needed

#### 3.1 Semantic Token Expansion

The current token set is minimal. We need to expand it for component-level semantics:

```css
@theme {
    /* --- Existing --- */
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-primary: var(--primary);

    /* --- New: Status colors --- */
    --color-error: oklch(0.577 0.245 27.325);
    --color-error-foreground: oklch(0.985 0 0);
    --color-success: oklch(0.627 0.194 149.214);
    --color-success-foreground: oklch(0.985 0 0);
    --color-warning: oklch(0.769 0.188 85.29);
    --color-warning-foreground: oklch(0.205 0 0);
    --color-info: oklch(0.623 0.214 259.815);
    --color-info-foreground: oklch(0.985 0 0);

    /* --- New: Interactive states --- */
    --color-ring: var(--primary); /* focus ring */
    --color-input-border: var(--border); /* default input border */
    --color-input-bg: var(--background); /* input background */
    --color-disabled: oklch(0.556 0 0 / 50%);

    /* --- New: Surface variants --- */
    --color-surface: var(--background);
    --color-surface-elevated: oklch(0.97 0 0);
    --color-overlay: oklch(0 0 0 / 50%);

    /* --- Radii --- */
    --radius-sm: 0.25rem;
    --radius-md: 0.375rem;
    --radius-lg: 0.5rem;

    /* --- Transitions --- */
    --duration-fast: 100ms;
    --duration-normal: 150ms;
    --duration-slow: 250ms;
}
```

Dark theme overrides follow the same pattern already established.

#### 3.2 Component-Level Theming

Components consume tokens via Tailwind classes referencing the CSS variables:

```tsx
// Good — theme-aware
className = 'bg-surface text-foreground border-input-border'

// Bad — hard-coded
className = 'bg-white text-gray-900 border-gray-200'
```

No component should ever reference a raw color value.

---

## 4. Accessibility Contract

Every component in this library must satisfy the following:

### 4.1 Keyboard Navigation

| Component            | Expected Keys                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Button               | `Enter`, `Space` → activate                                                              |
| TextField / Textarea | Standard text input behavior                                                             |
| Checkbox             | `Space` → toggle                                                                         |
| Radio                | `Arrow keys` → navigate group, `Space` → select                                          |
| Dropdown             | `Enter/Space` → open, `Arrow keys` → navigate, `Escape` → close, `Home/End` → first/last |
| Autocomplete         | Same as Dropdown + type-ahead filtering                                                  |
| DatePicker           | `Arrow keys` → navigate calendar grid, `Enter` → select, `Escape` → close                |
| Accordion            | `Enter/Space` → toggle, `Arrow keys` → move between triggers, `Home/End`                 |
| Tabs                 | `Arrow keys` → navigate tabs, `Enter/Space` → activate (manual mode), `Home/End`         |
| Modal                | `Escape` → close, `Tab` → trapped within modal, focus returned on close                  |
| Menu                 | `Arrow keys` → navigate, `Enter` → select, `Escape` → close                              |
| Tooltip              | `Escape` → dismiss, appears on focus for keyboard users                                  |
| Slider               | `Arrow keys` → adjust value, `Home/End` → min/max                                        |

### 4.2 ARIA Requirements

| Component    | ARIA Pattern                                                                            |
| ------------ | --------------------------------------------------------------------------------------- |
| TextField    | `aria-invalid`, `aria-describedby` (links to error/helper text), `aria-required`        |
| Checkbox     | `role="checkbox"`, `aria-checked` (including `"mixed"` for indeterminate)               |
| Radio        | `role="radiogroup"` on container, `role="radio"` + `aria-checked` on items              |
| Dropdown     | `role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant`             |
| Autocomplete | `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-activedescendant` |
| DatePicker   | `role="dialog"` on calendar popup, `role="grid"` on calendar, `aria-label` on days      |
| Accordion    | `role="region"`, `aria-expanded`, `aria-controls` / `aria-labelledby` pairing           |
| Tabs         | `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`     |
| Modal        | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`             |
| Menu         | `role="menu"`, `role="menuitem"`, `aria-expanded`, `aria-haspopup`                      |
| Tooltip      | `role="tooltip"`, `aria-describedby` on trigger                                         |
| Slider       | `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`    |

### 4.3 Focus Management

- **Visible focus indicators**: `focus-visible:outline-2 outline-offset-2 outline-ring` on all interactive elements. Never use `outline-none` without a replacement.
- **Focus trapping**: Modal and Menu trap focus. Use a `useFocusTrap` hook.
- **Focus restoration**: When a popover/modal closes, focus returns to the trigger element.
- **Skip links**: Not a component concern, but the library should not interfere with them.

### 4.4 Screen Reader Announcements

- Status changes (error messages appearing, accordion expanding) should use `aria-live="polite"` regions or role announcements.
- Loading states announced via `aria-busy` and live regions.

### 4.5 Motion & Reduced Motion

- All animations/transitions respect `prefers-reduced-motion: reduce`.
- Provide a Tailwind `motion-safe:` prefix for all animation classes.

---

## 5. Performance Strategy

### 5.1 Render Optimization

| Technique         | When to Apply                                                                   |
| ----------------- | ------------------------------------------------------------------------------- |
| `React.memo`      | On leaf components that receive stable primitive props (Button, Badge, InfoBox) |
| `useCallback`     | On event handlers passed to memoized children                                   |
| `useMemo`         | On computed class name strings, filtered/sorted option lists                    |
| Stable references | Context values wrapped in `useMemo` to prevent cascading re-renders             |
| State colocation  | Keep state as close to where it's used as possible; avoid lifting unnecessarily |

### 5.2 DOM Efficiency

- **Portals**: Modal, Tooltip, Dropdown popups render via `createPortal` to `document.body`. This avoids z-index wars and overflow clipping.
- **Conditional rendering**: Popup content is not mounted until opened (no hidden DOM bloat). Use a `keepMounted` prop for cases where consumers want to preserve state.
- **Event delegation**: For Menu and Dropdown with many items, attach a single click handler on the container, not on each item.

### 5.3 Bundle Considerations

- Each component is in its own directory with a barrel export.
- The top-level `src/components/index.ts` re-exports everything — tree-shaking handles the rest (Vite + ESM).
- No lodash, no moment, no heavy utility libraries. Use native APIs.
- DatePicker: use `Intl.DateTimeFormat` for formatting, not a date library.

### 5.4 CSS Performance

- Tailwind 4 generates only the classes used — no purge configuration needed.
- Avoid dynamic class generation that Tailwind can't statically analyze:

```tsx
// Bad — Tailwind can't see this
className={`text-${color}-500`}

// Good — full class names present in source
const colorMap = {
  error: 'text-error',
  success: 'text-success',
} as const;
```

---

## 6. Component Catalog

### Final Component List (25 components)

Organized by category:

#### Form Layout

| #   | Component       | Notes                                                  |
| --- | --------------- | ------------------------------------------------------ |
| 0   | **FormControl** | Shared label/helperText/error wrapper for naked inputs |

#### Form Inputs

| #   | Component        | Variants / Sub-types                                     |
| --- | ---------------- | -------------------------------------------------------- |
| 1   | **TextField**    | `text`, `number`, `amount`, `email`, `phone`, `password` |
| 2   | **Textarea**     | Auto-resize, character count                             |
| 3   | **Checkbox**     | Single, indeterminate                                    |
| 4   | **Radio**        | Radio group with RadioItem                               |
| 5   | **Dropdown**     | Single select with options list                          |
| 6   | **Autocomplete** | Filterable dropdown with text input                      |
| 7   | **DatePicker**   | Single date, date range, age (DOB with computed age)     |
| 8   | **Slider**       | Single value, range (two thumbs)                         |

#### Actions & Navigation

| #   | Component   | Notes                                                         |
| --- | ----------- | ------------------------------------------------------------- |
| 9   | **Button**  | Already implemented — extend with loading state, icon support |
| 10  | **Menu**    | Dropdown menu triggered by a button                           |
| 11  | **Tabs**    | Horizontal tab bar with panels                                |
| 12  | **Stepper** | Multi-step progress indicator                                 |
| 13  | **Sidebar** | Collapsible navigation sidebar with sections                  |

#### Disclosure & Overlay

| #   | Component     | Notes                                |
| --- | ------------- | ------------------------------------ |
| 14  | **Accordion** | Single / multiple expand modes       |
| 15  | **Modal**     | Dialog with backdrop, focus trap     |
| 16  | **Tooltip**   | Hover/focus tooltip with positioning |

#### Content & Layout

| #   | Component    | Notes                                                 |
| --- | ------------ | ----------------------------------------------------- |
| 17  | **InfoBox**  | Alert/info/warning/error status box                   |
| 18  | **ReadMore** | Expandable text with "Read more" / "Read less" toggle |
| 19  | **Truncate** | Text truncation with tooltip on hover                 |

#### Additional Components

| #   | Component  | Notes                                            |
| --- | ---------- | ------------------------------------------------ |
| 20  | **Toggle** | Switch component for boolean settings            |
| 21  | **Chip**   | Tag/badge with variants, dismissible, selectable |

### Trimmed Components (with rationale)

These are not included in the initial build:

| Component      | Reason     |
| -------------- | ---------- |
| ~~Breadcrumb~~ | Not listed |
| ~~Avatar~~     | Not listed |
| ~~Badge~~      | Not listed |

---

## 7. Component Specifications

### 7.0 FormControl

**Purpose**: Shared layout wrapper that renders label, helper text, and error message around any naked form input. Extracted so that core inputs stay "naked" — just the interactive control — enabling flexible form layouts (horizontal labels, grouped fields, no labels).

**File**: `src/components/form-control/form-control.tsx`

**Props**:

```typescript
interface FormControlProps {
    label?: string
    helperText?: string
    /** Error message — overrides helperText when present */
    error?: string
    required?: boolean
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    fullWidth?: boolean
    /** Base ID for aria associations (auto-generated if not provided) */
    id?: string
    className?: string
    children: ReactNode
}
```

**Derived IDs** (from base `id`):

- `${id}` → `htmlFor` on `<label>` (consumer passes same ID to child input)
- `${id}-label` → `id` attribute on `<label>`
- `${id}-error` → `id` on error `<p>` element
- `${id}-helper` → `id` on helper `<p>` element

**Structure**:

```
<div class="flex flex-col gap-1.5">
  <label htmlFor={id}>{label} {required && *}</label>
  {children}                    ← naked input goes here
  <p>{error || helperText}</p>
</div>
```

**Components that use FormControl**: TextField, Textarea, Dropdown, Autocomplete, DatePicker.

**Components that don't use FormControl** (label is structurally part of the control):

- Checkbox — label wraps/beside the checkbox, it's a click target
- Toggle — label beside the switch
- Radio — group label + per-option labels are integral to the radiogroup pattern
- Slider — label is aria-label for the thumb

---

### 7.1 TextField

**Purpose**: Naked single-line text input with built-in validation UX for common field types. Label/helperText/error are handled by `FormControl` wrapper.

**File**: `src/components/text-field/text-field.tsx`

**Props**:

```typescript
interface TextFieldProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size'
> {
    /** Visual and behavioral variant */
    fieldType?: 'text' | 'number' | 'amount' | 'email' | 'phone' | 'password'
    /** Size of the input */
    size?: 'sm' | 'md' | 'lg'
    /** Visual style variant */
    variant?: 'outlined' | 'filled' | 'contained'
    /** Left icon/element */
    startAdornment?: ReactNode
    /** Right icon/element */
    endAdornment?: ReactNode
}
```

> **Note**: Error border styling is driven by `aria-invalid` prop, not an `error` string. This is more semantically correct — the visual state derives from the accessibility state.

**Field Type Behaviors**:

| Type       | Input `type`                      | Extra Behavior                                                                              |
| ---------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `text`     | `text`                            | None                                                                                        |
| `number`   | `text` with `inputMode="numeric"` | Filters non-numeric input, allows `-` and `.`                                               |
| `amount`   | `text` with `inputMode="decimal"` | Formats with locale-aware thousand separators on blur, currency symbol via `startAdornment` |
| `email`    | `email`                           | Browser-native email keyboard on mobile                                                     |
| `phone`    | `tel`                             | `inputMode="tel"`, optional format mask                                                     |
| `password` | `password`                        | Toggle visibility button as `endAdornment`                                                  |

> **Design decision — `number` and `amount` use `type="text"`**: Native `<input type="number">` has well-documented UX problems (scroll-to-change, no formatting, inconsistent validation across browsers). Using `type="text"` with `inputMode` gives us mobile numeric keyboards without the baggage.

**Accessibility**:

- `<label>` is associated via `htmlFor`/`id` (auto-generated if not provided).
- Error text linked via `aria-describedby`.
- `aria-invalid="true"` when `error` is present.
- `aria-required` mirrors `required` prop.
- Password toggle button has `aria-label="Show password"` / `"Hide password"`.

**Structure** (naked — wrapped by FormControl for label/error):

```
┌─[icon]─[input text]─[icon]─┐
└─────────────────────────────┘
```

---

### 7.2 Textarea

**File**: `src/components/textarea/textarea.tsx`

**Props**:

```typescript
interface TextareaProps extends Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'size'
> {
    size?: 'sm' | 'md' | 'lg'
    /** Visual style variant */
    variant?: 'outlined' | 'filled' | 'contained'
    /** Enable auto-resize based on content */
    autoResize?: boolean
    /** Max rows before scrolling (only with autoResize) */
    maxRows?: number
    /** Show character count (renders below textarea) */
    showCount?: boolean
}
```

> **Note**: Naked component — label/helperText/error handled by `FormControl`. Error border driven by `aria-invalid`. Character count (`showCount`) stays inside the component as it's structurally part of the textarea.

**Auto-resize**: Uses `scrollHeight` measurement on input to dynamically set height. Capped at `maxRows` if specified.

---

### 7.3 Checkbox

**File**: `src/components/checkbox/checkbox.tsx`

**Props**:

```typescript
interface CheckboxProps extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size'
> {
    size?: 'sm' | 'md' | 'lg'
    /** Label text */
    label?: string
    /** Visual indeterminate state */
    indeterminate?: boolean
    /** Error message */
    error?: string
}
```

**Implementation Notes**:

- Uses native `<input type="checkbox">` visually hidden with a custom styled `<span>` for the check indicator.
- Indeterminate state set via `ref.current.indeterminate = true` (not a native HTML attribute).
- Custom check/dash SVG icons rendered inside the indicator.

**Accessibility**:

- Native checkbox semantics preserved (no `role` override needed).
- `aria-checked="mixed"` announced when indeterminate.
- Label is clickable (wrapping `<label>` or `htmlFor`).

---

### 7.4 Radio

**File**: `src/components/radio/radio.tsx`

**Flat API** (compound pattern deferred):

```tsx
<Radio
    label="Payment method"
    value={selected}
    onChange={setSelected}
    options={[
        { value: 'card', label: 'Credit Card' },
        { value: 'bank', label: 'Bank Transfer' },
        {
            value: 'wallet',
            label: 'Digital Wallet',
            description: 'Pay with UPI or wallet',
        },
    ]}
/>
```

**Props**:

```typescript
interface RadioOption {
    value: string
    label: string
    description?: string
    disabled?: boolean
}

interface RadioProps {
    options: RadioOption[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    label?: string
    name?: string
    orientation?: 'horizontal' | 'vertical'
    size?: 'sm' | 'md' | 'lg'
    error?: string
    disabled?: boolean
}
```

**Accessibility**:

- `RadioGroup` renders with `role="radiogroup"` and `aria-labelledby`.
- `RadioItem` uses native `<input type="radio">` (visually hidden) + custom indicator.
- Arrow key navigation within group (up/down for vertical, left/right for horizontal).
- `Tab` moves focus into/out of the group; arrows move within.

---

### 7.5 Dropdown (Select)

**File**: `src/components/dropdown/dropdown.tsx`

**Props**:

```typescript
interface DropdownOption {
    value: string
    label: string
    disabled?: boolean
}

interface DropdownProps {
    options: DropdownOption[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    variant?: 'outlined' | 'filled' | 'contained'
    disabled?: boolean
    id?: string
    'aria-invalid'?: boolean | 'true' | 'false'
    'aria-labelledby'?: string
}
```

> **Note**: Naked component — label/helperText/error handled by `FormControl`. Use `aria-labelledby` to associate with FormControl's label.

**Implementation**:

- Custom dropdown (not native `<select>`) for consistent styling.
- Trigger button shows selected label or placeholder.
- Options list rendered via `createPortal` and positioned with a `useFloating` utility (a lightweight custom hook using `getBoundingClientRect`, not a library).
- Click outside and `Escape` close the dropdown.

**Accessibility**:

- Trigger: `role="combobox"`, `aria-expanded`, `aria-haspopup="listbox"`, `aria-activedescendant`.
- Listbox: `role="listbox"`, each option `role="option"`, `aria-selected`.
- Full keyboard support: `Enter/Space` to open, arrows to navigate, `Enter` to select, `Escape` to close, `Home/End` to jump.
- Type-ahead: typing characters jumps to matching option.

---

### 7.6 Autocomplete

**File**: `src/components/autocomplete/autocomplete.tsx`

**Props**:

```typescript
interface AutocompleteProps<T extends DropdownOption = DropdownOption> {
    options: T[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    /** Custom filter function. Default: case-insensitive label match */
    filterFn?: (option: T, inputValue: string) => boolean
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    variant?: 'outlined' | 'filled' | 'contained'
    disabled?: boolean
    id?: string
    'aria-invalid'?: boolean | 'true' | 'false'
    'aria-labelledby'?: string
    /** Text shown when no options match */
    noResultsText?: string
}
```

> **Note**: Naked component — label/helperText/error handled by `FormControl`. Live region for result count stays inside the component.

**Implementation**:

- Input field + dropdown list combination.
- Filtering happens on every keystroke — use `useMemo` with the input value as dependency.
- Debouncing is **not** built-in (filtering is client-side and synchronous). If consumers need async search, they control `options` externally.
- Highlight matching text in options using `<mark>`.

**Accessibility**:

- `role="combobox"` on input, `aria-autocomplete="list"`, `aria-expanded`.
- Live option count announced via `aria-live` region: "3 results available".
- `aria-activedescendant` tracks highlighted option.

---

### 7.7 DatePicker

**File**: `src/components/date-picker/date-picker.tsx`

**Sub-variants**: Single date, Date range, Age (DOB with computed age display).

**Props**:

```typescript
interface DatePickerProps {
    value?: Date | null
    defaultValue?: Date | null
    onChange?: (date: Date | null) => void
    size?: 'sm' | 'md' | 'lg'
    /** Min selectable date */
    minDate?: Date
    /** Max selectable date */
    maxDate?: Date
    /** Disable specific dates */
    shouldDisableDate?: (date: Date) => boolean
    /** Locale for formatting (default: browser locale) */
    locale?: string
    placeholder?: string
    disabled?: boolean
    readOnly?: boolean
    clearable?: boolean
    id?: string
    views?: ('day' | 'month' | 'year')[]
    openTo?: 'day' | 'month' | 'year'
    yearsOrder?: 'asc' | 'desc'
    orientation?: 'portrait' | 'landscape'
    className?: string
}
```

> **Note**: Naked component — label/helperText/error handled by `FormControl`. Error border driven by `aria-invalid`.

**Implementation**:

- Calendar grid rendered in a portal popup.
- Month/year navigation with month name and year header.
- `Intl.DateTimeFormat` for locale-aware month/day names and formatting.
- **No date library dependency**.
- Age mode: shows a text display like "23 years, 4 months" below the input, computed from selected DOB.
- Range mode: two-calendar view (current month + next month), click start then click end.

**Accessibility**:

- Calendar popup: `role="dialog"`, `aria-modal="true"`, `aria-label="Choose date"`.
- Calendar grid: `role="grid"`, rows `role="row"`, cells `role="gridcell"`.
- Each day button: `aria-label` with full date ("Tuesday, January 14, 2025"), `aria-selected`, `aria-disabled`.
- Arrow key navigation within calendar grid.
- `Escape` closes the popup.
- Focus trapped within calendar when open.

**Performance**:

- Calendar grid memoized — only recalculates when month/year changes.
- Day cells are memoized individually.

---

### 7.8 Slider

**File**: `src/components/slider/slider.tsx`

**Props**:

```typescript
interface SliderProps {
    /** Single value or [min, max] for range */
    value?: number | [number, number]
    defaultValue?: number | [number, number]
    onChange?: (value: number | [number, number]) => void
    min?: number
    max?: number
    step?: number
    label?: string
    /** Show current value label above thumb */
    showValue?: boolean
    /** Format the displayed value */
    formatValue?: (value: number) => string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    orientation?: 'horizontal' | 'vertical'
}
```

**Implementation**:

- Custom implementation (not native `<input type="range">`) for styling control and range mode.
- Track, fill, and thumb(s) rendered as `<div>` elements.
- Pointer events for drag interaction, with `pointermove` on `document` during drag.
- Snap to `step` values.
- Range mode: two thumbs, cannot cross each other.

**Accessibility**:

- Each thumb: `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `tabindex="0"`.
- Arrow keys adjust value by `step`. `Page Up/Down` adjust by 10x step. `Home/End` go to min/max.

---

### 7.9 Button (Enhancement)

**File**: `src/components/button/button.tsx` (existing)

**Additions to existing Button**:

```typescript
// New props to add
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    // ... existing props ...
    /** Show loading spinner and disable interaction */
    loading?: boolean
    /** Icon element placed before children */
    startIcon?: ReactNode
    /** Icon element placed after children */
    endIcon?: ReactNode
}
```

- Loading state: spinner replaces `startIcon` (or shows in its place), button disabled, `aria-busy="true"`.
- Icon sizing matches the `size` prop.
- **No breaking changes** to existing API.

---

### 7.10 Menu

**File**: `src/components/menu/menu.tsx`

**Flat API** (compound pattern deferred):

```tsx
<Menu
    trigger={<Button variant="outlined">Options</Button>}
    items={[
        { label: 'Edit', onSelect: handleEdit },
        { label: 'Duplicate', onSelect: handleDuplicate },
        { type: 'separator' },
        { label: 'Delete', onSelect: handleDelete, variant: 'danger' },
    ]}
/>
```

**Props**:

```typescript
interface MenuItemConfig {
    type?: 'item' | 'separator'
    label?: string
    onSelect?: () => void
    variant?: 'default' | 'danger'
    disabled?: boolean
}

interface MenuProps {
    trigger: ReactElement
    items: MenuItemConfig[]
    placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
    size?: 'sm' | 'md' | 'lg'
}
```

**Implementation**:

- Content rendered via portal.
- Positioning relative to trigger (below-start by default, flips if no space).
- Click outside or `Escape` closes.
- Focus management: first item focused on open, arrow keys navigate, focus returns to trigger on close.

**Accessibility**:

- Trigger: `aria-haspopup="menu"`, `aria-expanded`.
- Content: `role="menu"`.
- Items: `role="menuitem"`.
- Full keyboard navigation per WAI-ARIA Menu pattern.

---

### 7.11 Tabs

**File**: `src/components/tabs/tabs.tsx`

**Flat API** (compound pattern deferred):

```tsx
<Tabs
    defaultValue="overview"
    items={[
        { value: 'overview', label: 'Overview', content: <OverviewPanel /> },
        { value: 'analytics', label: 'Analytics', content: <AnalyticsPanel /> },
        { value: 'settings', label: 'Settings', content: <SettingsPanel /> },
    ]}
/>
```

**Props**:

```typescript
interface TabItem {
    value: string
    label: ReactNode
    content: ReactNode
    disabled?: boolean
}

interface TabsProps {
    items: TabItem[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    /** Manual: click to activate. Automatic: focus activates */
    activationMode?: 'manual' | 'automatic'
    orientation?: 'horizontal' | 'vertical'
    /** Keep inactive panels in DOM */
    keepMounted?: boolean
}
```

**Accessibility**:

- Tab list: `role="tablist"`, `aria-orientation`.
- Each tab: `role="tab"`, `aria-selected`, `aria-controls`.
- Each panel: `role="tabpanel"`, `aria-labelledby`.
- Arrow keys navigate between tabs, `Home/End` jump to first/last.
- In `automatic` mode, focus change activates the tab.

**Performance**:

- Inactive panels are unmounted by default. Set `keepMounted` to persist DOM.

---

### 7.12 Stepper

**File**: `src/components/stepper/stepper.tsx`

**Props**:

```typescript
interface Step {
    label: string
    description?: string
    optional?: boolean
}

interface StepperProps {
    steps: Step[]
    activeStep: number
    orientation?: 'horizontal' | 'vertical'
    size?: 'sm' | 'md' | 'lg'
}
```

**Implementation**:

- Visual-only progress indicator (not a form wizard — consumers control `activeStep`).
- States: completed (checkmark), active (highlighted), upcoming (muted).
- Connector lines between steps.

**Accessibility**:

- `aria-current="step"` on the active step.
- Step numbers announced: "Step 2 of 4: Payment".
- Uses an `<ol>` for semantic ordering.

---

### 7.13 Accordion

**File**: `src/components/accordion/accordion.tsx`

**Flat API** (compound pattern deferred):

```tsx
<Accordion
    type="single"
    defaultValue="item-1"
    items={[
        { value: 'item-1', trigger: 'Section 1', content: <p>Content 1</p> },
        { value: 'item-2', trigger: 'Section 2', content: <p>Content 2</p> },
    ]}
/>
```

**Props**:

```typescript
interface AccordionItem {
    value: string
    trigger: ReactNode
    content: ReactNode
    disabled?: boolean
}

interface AccordionProps {
    items: AccordionItem[]
    /** 'single' allows one open at a time, 'multiple' allows many */
    type?: 'single' | 'multiple'
    value?: string | string[]
    defaultValue?: string | string[]
    onChange?: (value: string | string[]) => void
}
```

**Accessibility**:

- Trigger: `<button>` with `aria-expanded`, `aria-controls`.
- Content: `role="region"`, `aria-labelledby`.
- Arrow keys navigate between triggers within the accordion.
- `Home/End` jump to first/last trigger.

**Animation**:

- Content height animated via `grid-template-rows: 0fr` → `1fr` transition (pure CSS, no JS measurement needed).
- Respects `prefers-reduced-motion`.

---

### 7.14 Modal

**File**: `src/components/modal/modal.tsx`

**Props**:

```typescript
interface ModalProps {
    open: boolean
    onClose: () => void
    /** Title displayed in header */
    title?: string
    /** Description for screen readers */
    description?: string
    /** Size of the modal */
    size?: 'sm' | 'md' | 'lg' | 'fullscreen'
    /** Whether clicking backdrop closes the modal */
    closeOnBackdropClick?: boolean
    /** Whether Escape key closes the modal */
    closeOnEscape?: boolean
    children: ReactNode
}
```

**Implementation**:

- Rendered via `createPortal` to `document.body`.
- Backdrop with `bg-overlay` (semi-transparent).
- Body scroll locked when open (`overflow: hidden` on `<body>`).
- Focus trapped within modal via `useFocusTrap` hook.
- Focus moves to first focusable element on open.
- Focus returns to trigger element on close.
- Entrance/exit animations (fade + scale) using CSS transitions.

**Accessibility**:

- `role="dialog"`, `aria-modal="true"`.
- `aria-labelledby` linked to title.
- `aria-describedby` linked to description.
- Close button with `aria-label="Close"`.

---

### 7.15 Tooltip

**File**: `src/components/tooltip/tooltip.tsx`

**Props**:

```typescript
interface TooltipProps {
    content: ReactNode
    /** Preferred placement */
    placement?: 'top' | 'bottom' | 'left' | 'right'
    /** Delay before showing (ms) */
    delayShow?: number
    /** Delay before hiding (ms) */
    delayHide?: number
    children: ReactElement // Single child that acts as trigger
}
```

**Implementation**:

- Hover on trigger → show tooltip after delay.
- Focus on trigger → show tooltip immediately (keyboard users).
- Rendered via portal, positioned relative to trigger.
- Flips placement if insufficient space.
- Arrow/caret pointing to trigger.

**Accessibility**:

- Tooltip: `role="tooltip"`, unique `id`.
- Trigger: `aria-describedby` referencing tooltip `id`.
- `Escape` dismisses the tooltip.
- Tooltip content is not interactive (no links/buttons inside — use Popover for that).

---

### 7.16 InfoBox

**File**: `src/components/info-box/info-box.tsx`

**Props**:

```typescript
interface InfoBoxProps {
    variant: 'info' | 'success' | 'warning' | 'error'
    title?: string
    /** Dismissible */
    dismissible?: boolean
    onDismiss?: () => void
    children: ReactNode
}
```

**Implementation**:

- Color-coded container using semantic color tokens (`bg-info/10`, `text-info`, etc.).
- Icon per variant (info circle, checkmark, warning triangle, error circle).
- Optional close button.

**Accessibility**:

- `role="alert"` for `error` and `warning` variants (assertive announcement).
- `role="status"` for `info` and `success` variants (polite announcement).
- Dismiss button: `aria-label="Dismiss"`.

---

### 7.17 ReadMore

**File**: `src/components/read-more/read-more.tsx`

**Props**:

```typescript
interface ReadMoreProps {
    /** Maximum number of lines before truncation */
    lines?: number
    /** "Read more" button text */
    moreText?: string
    /** "Read less" button text */
    lessText?: string
    children: ReactNode
}
```

**Implementation**:

- Uses CSS `line-clamp` for truncation.
- Measures if content is actually truncated (compare `scrollHeight` vs `clientHeight`) — if not, hides the toggle button.
- Toggle button styled as inline link.

**Accessibility**:

- Toggle button: `aria-expanded="true|false"`.
- Content region: `aria-label` describing expandable nature.

---

### 7.18 Truncate

**File**: `src/components/truncate/truncate.tsx`

**Props**:

```typescript
interface TruncateProps {
    /** Max width before truncation (CSS value or Tailwind class) */
    maxWidth?: string
    /** Number of lines (defaults to 1) */
    lines?: number
    children: string
}
```

**Implementation**:

- Single line: `text-overflow: ellipsis`, `overflow: hidden`, `white-space: nowrap`.
- Multi-line: CSS `line-clamp`.
- Tooltip shown on hover/focus **only when text is actually truncated** (compare `scrollWidth` vs `clientWidth`).

**Accessibility**:

- Full text available via tooltip (`aria-describedby`).
- Or use `aria-label` with full text on the container.

---

## 8. File & Export Conventions

### Directory Structure (per component)

```
src/components/
├── index.ts                          # Barrel export for all components
├── button/
│   ├── index.ts                      # Barrel export
│   ├── button.tsx                     # Component
│   ├── button.stories.tsx            # Storybook stories
│   └── button.test.tsx               # Tests (future)
├── text-field/
│   ├── index.ts
│   ├── text-field.tsx
│   ├── text-field.stories.tsx
│   └── use-text-field.ts             # Hook (if logic is complex)
├── dropdown/
│   ├── index.ts
│   ├── dropdown.tsx
│   └── dropdown.stories.tsx
└── ...
```

### Naming Conventions

| Item           | Convention                       | Example                           |
| -------------- | -------------------------------- | --------------------------------- |
| Directory      | kebab-case                       | `text-field/`, `date-picker/`     |
| Component file | kebab-case                       | `text-field.tsx`                  |
| Component name | PascalCase                       | `TextField`, `DatePicker`         |
| Props type     | `{Name}Props`                    | `TextFieldProps`                  |
| Hook           | `use{Name}`                      | `useControllable`, `useFocusTrap` |
| Constants      | UPPER_SNAKE or `as const` object | `SIZES`, `variantStyles`          |
| Story file     | `{name}.stories.tsx`             | `text-field.stories.tsx`          |

### Shared Hooks (src/hooks/)

These hooks are extracted because they serve multiple components:

| Hook                                             | Used By                                           |
| ------------------------------------------------ | ------------------------------------------------- |
| `useControllable(value, defaultValue, onChange)` | All form components                               |
| `useFocusTrap(ref, active)`                      | Modal, Menu                                       |
| `useFloating(triggerRef, contentRef, options)`   | Dropdown, Autocomplete, Tooltip, DatePicker, Menu |
| `useClickOutside(ref, handler)`                  | Dropdown, Autocomplete, DatePicker, Menu          |
| `useId()`                                        | All components needing stable IDs for ARIA        |
| `useMediaQuery(query)`                           | Reduced motion detection, responsive behavior     |

---

## 9. Testing & Quality Gates

### Storybook Stories (Required for every component)

Each component must have:

1. **Default story** with all controls exposed.
2. **Variant stories** showing each visual variant.
3. **State stories**: disabled, error, loading (where applicable).
4. **Accessibility story**: demonstrates keyboard navigation and screen reader behavior.
5. **Interactive story** (play functions): automated interaction tests within Storybook.

### Accessibility Audit

- Storybook a11y addon (already configured) — all stories must pass with **zero violations**.
- Manual testing checklist per component:
    - [ ] Keyboard-only navigation works
    - [ ] Screen reader announces correctly (VoiceOver + NVDA)
    - [ ] Focus indicator visible
    - [ ] Color contrast meets AA (4.5:1 for text, 3:1 for UI elements)
    - [ ] Works at 200% zoom
    - [ ] Respects `prefers-reduced-motion`

### ESLint

- `jsx-a11y` plugin already active — all rules must pass.
- No `eslint-disable` for accessibility rules.

---

## 10. Implementation Order

The order is based on dependency graph and building-block priority:

### Phase 1 — Foundation & Hooks ✅

1. ~~Shared hooks (`useControllable`, `useId`, `useClickOutside`, `useFloating`, `useFocusTrap`, `useMediaQuery`)~~
2. ~~Semantic color tokens expansion in `src/index.css`~~
3. ~~Button enhancement (loading, icons)~~

> **Completed** — commit `544a8f2`

### Phase 2 — Core Form Inputs

4. TextField (all field types)
5. Textarea
6. Checkbox
7. Radio (flat API with options array)

### Phase 3 — Complex Form Inputs

8. Dropdown
9. Autocomplete (builds on Dropdown patterns)
10. Slider
11. DatePicker (single → range → age)

### Phase 4 — Disclosure & Overlay ✅

12. ~~Tooltip~~
13. ~~Modal~~
14. ~~Menu~~
15. ~~Accordion~~

> **Completed** — commit `e06ea43`

### Phase 5 — Navigation & Layout ✅

16. ~~Tabs~~
17. ~~Stepper~~
18. ~~Sidebar~~
19. ~~Toggle~~
20. ~~Chip~~

> **Completed**

### Phase 6 — Content Components

21. InfoBox
22. ReadMore
23. Truncate

---

## 11. Core / Client Layer Architecture

### Layer Separation

The component library is structured as two distinct layers:

```
Core Layer (src/components/)          Client Layer (app-specific)
─────────────────────────────         ─────────────────────────────
Pure UI components                    RHF wrappers + app conventions
No form library dependency            Imports from core layer
Controlled/uncontrolled via           Always controlled (by RHF)
  useControllable hook
FormControl + naked inputs            RHF wrappers compose
                                        FormControl + naked input
Used directly in Storybook,           Used in application forms
  tests, non-form contexts
```

- **Core components** are framework-agnostic. They accept standard props (`value`, `onChange`, `ref`, `className`) and know nothing about React Hook Form or any form library.
- **Core form inputs are "naked"** — they render just the interactive control (input, textarea, button trigger), with no label, helper text, or error message. Error border styling is driven by `aria-invalid`, not an `error` string prop.
- **FormControl** is a core layout component that wraps any naked input to add label, helperText, error message, and fullWidth layout.
- **Client layer** consumes core components through thin RHF wrappers for form inputs. RHF wrappers compose `FormControl` + naked input + aria wiring. Non-form components (Modal, Tabs, Accordion, InfoBox, Tooltip, etc.) are used directly from core with no wrapper.

### React Hook Form Integration

RHF wrappers live in the client layer (e.g., `src/lib/rhf.tsx` or equivalent). Each wrapper is a small function (~5–10 lines) that:

1. Calls `useController({ control, name })` to get `field` and `fieldState`.
2. Spreads `field` props (`value`, `onChange`, `onBlur`, `ref`) onto the core component.
3. Maps `fieldState.error?.message` to the core component's `error` prop.

```tsx
// Client layer — RHF wrapper composes FormControl + naked input
export function RHFTextField<T extends FieldValues>({
    control,
    name,
    label,
    helperText,
    required,
    fullWidth,
    size,
    ...rest
}: { control: Control<T>; name: Path<T> } & Omit<
    TextFieldProps,
    'value' | 'onChange'
> &
    Pick<FormControlProps, 'label' | 'helperText' | 'required' | 'fullWidth'>) {
    const { field, fieldState } = useController({ control, name })
    const id = useId(undefined, 'rhf-text-field')
    return (
        <FormControl
            id={id}
            label={label}
            helperText={helperText}
            error={fieldState.error?.message}
            required={required}
            fullWidth={fullWidth}
            size={size}
            disabled={rest.disabled}
        >
            <TextField
                {...rest}
                {...field}
                id={id}
                size={size}
                aria-invalid={!!fieldState.error}
                aria-describedby={
                    fieldState.error
                        ? `${id}-error`
                        : helperText
                          ? `${id}-helper`
                          : undefined
                }
            />
        </FormControl>
    )
}
```

**Consumer usage** — no manual wiring:

```tsx
const { control, handleSubmit } = useForm<MyFormSchema>()

<RHFTextField control={control} name="email" label="Email" fieldType="email" />
<RHFDropdown control={control} name="country" label="Country" options={countries} />
<RHFDatePicker control={control} name="dob" label="Date of Birth" />
```

Components that need RHF wrappers (form inputs): TextField, Textarea, Checkbox, Radio, Dropdown, Autocomplete, DatePicker, Slider.

Components used directly from core (no wrapper needed): Button, Menu, Tabs, Stepper, Accordion, Modal, Tooltip, InfoBox, ReadMore, Truncate.

### Styling Customization at the Client Layer

Core components own their default styles. The client layer can customize them through three mechanisms:

1. **Default `className` in RHF wrappers** (primary approach) — Since every form component flows through an RHF wrapper, the wrapper is the natural place to inject client-specific class defaults. Per-usage `className` still wins because core components merge `className` last.

    ```tsx
    export function RHFTextField<T extends FieldValues>({
        className,
        ...rest
    }: RHFTextFieldProps<T>) {
        const { field, fieldState } = useController({ control, name })
        return (
            <TextField
                {...rest}
                {...field}
                error={fieldState.error?.message}
                className={cn('client-specific-overrides', className)}
            />
        )
    }
    ```

2. **CSS custom properties** — Core components consume theme tokens (`--color-input-border`, `--color-ring`, etc.). The client layer can redefine these variables in its own CSS scope. No class overwriting needed — core components pick up new values automatically.

3. **`className` prop on direct usage** — For non-form components used directly from core, pass `className` per usage. These components tend to have less cross-app variation so a centralized override is rarely needed.

---

## Appendix: Key Technical Decisions Log

| Decision                    | Chosen                                 | Alternative Considered            | Rationale                                                                                   |
| --------------------------- | -------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| No Radix/Headless UI        | Build from scratch                     | Use Radix primitives              | Full control, no dependency churn, team learns the internals                                |
| No date library             | `Intl.DateTimeFormat` + native `Date`  | date-fns / dayjs                  | Zero bundle cost, sufficient for our date picker needs                                      |
| CSS variables for theming   | OKLch tokens in `:root`                | Tailwind config theme             | Already established, runtime switchable, OKLch is perceptually uniform                      |
| Portal for popups           | `createPortal` to `body`               | Inline with overflow visible      | Avoids stacking context and overflow clipping issues                                        |
| Custom floating positioning | Lightweight hook                       | `@floating-ui/react`              | Avoid dependency for simple positioning logic; can upgrade later if edge cases arise        |
| `type="text"` for numbers   | `inputMode="numeric"`                  | `type="number"`                   | Better UX, no scroll-to-change, allows formatting                                           |
| Multi-part components       | Flat API (items array) initially       | Compound pattern (Component.Sub)  | Flat API ships faster; compound pattern will be defined later once usage patterns are clear |
| Ref handling                | React 19 native ref prop               | `React.forwardRef`                | React 19 passes ref as a regular prop — `forwardRef` wrapper is no longer needed            |
| Animation approach          | CSS transitions + `grid-template-rows` | Framer Motion / JS animation      | Zero-dependency, performant, `prefers-reduced-motion` trivial to support                    |
| RHF integration             | Thin wrappers in client layer          | RHF props baked into core         | Core stays framework-agnostic; wrappers are trivial glue; no dead weight outside forms      |
| Style overrides             | Default className in RHF wrappers      | Theme provider / config object    | No extra abstraction; wrappers are already the single point of contact between layers       |
| FormControl extraction      | Core layout component, naked inputs    | Label/error baked into each input | Enables flexible form layouts; RHF wrappers compose FormControl + naked input + aria wiring |
| Error border styling        | `aria-invalid` prop                    | `error` string prop               | Visual state derives from accessibility state; more semantically correct                    |

---

_This plan is a living document. Update it as implementation decisions are refined._
