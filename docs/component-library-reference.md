# NVest Component Library Reference

> React 19 &middot; TypeScript 5.9 &middot; Tailwind CSS 4 &middot; Storybook 10

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Design Token System](#design-token-system)
3. [Component Catalog](#component-catalog)
    - [Form Layout](#1-form-layout)
    - [Form Inputs (Naked)](#2-form-inputs-naked)
    - [Form Inputs (Self-Contained)](#3-form-inputs-self-contained)
    - [Actions & Navigation](#4-actions--navigation)
    - [Disclosure & Overlay](#5-disclosure--overlay)
    - [Content & Display](#6-content--display)
    - [Feedback & Notifications](#7-feedback--notifications)
    - [Data](#8-data)
4. [Shared Hooks](#shared-hooks)
5. [React Hook Form Integration Plan](#react-hook-form-integration-plan)
    - [Core / Client Layer Separation](#coreclient-layer-separation)
    - [RHF Wrapper Architecture](#rhf-wrapper-architecture)
    - [Components Requiring Wrappers](#components-requiring-rhf-wrappers)
    - [Components Used Directly (No Wrapper)](#components-used-directly-no-wrapper)
    - [Wrapper Implementation Reference](#wrapper-implementation-reference)
    - [Consumer Usage](#consumer-usage)
    - [Styling Customization at Client Layer](#styling-customization-at-client-layer)
    - [Implementation Checklist](#implementation-checklist)

---

## Architecture Overview

```
src/
├── components/           # Core UI layer (29 components)
│   ├── {name}/
│   │   ├── {name}.tsx          # Component implementation
│   │   ├── index.ts            # Barrel export (component + types + constants)
│   │   └── {name}.stories.tsx  # Storybook stories
│   └── ...
├── hooks/                # Shared hooks (7 hooks)
│   ├── useControllable.ts
│   ├── useId.ts
│   ├── useClickOutside.ts
│   ├── useFloating.ts
│   ├── useFocusTrap.ts
│   ├── useMediaQuery.ts
│   └── useVirtualizer.ts
├── index.css             # OKLCH design tokens (light/dark/ocean/forest/corporate)
└── lib/                  # (Future) Client layer — RHF wrappers
    └── rhf.tsx
```

**Key architectural decisions:**

| Decision             | Approach                               | Rationale                                          |
| -------------------- | -------------------------------------- | -------------------------------------------------- |
| No Radix/Headless UI | Built from scratch                     | Full control, no dependency churn                  |
| No date library      | `Intl.DateTimeFormat` + native `Date`  | Zero bundle cost                                   |
| Theming              | OKLCH CSS custom properties            | Runtime-switchable, perceptually uniform           |
| Portals              | `createPortal` for popups              | Avoids stacking context / overflow clipping        |
| Ref handling         | React 19 native ref prop               | No `forwardRef` wrapper needed                     |
| Animation            | CSS transitions + `grid-template-rows` | Zero dependency, respects `prefers-reduced-motion` |
| Form integration     | Thin RHF wrappers in client layer      | Core stays framework-agnostic                      |

---

## Design Token System

**File:** `src/index.css`

Five themes implemented as CSS custom properties with OKLCH color model:

| Theme     | Selector     | Description              |
| --------- | ------------ | ------------------------ |
| Light     | `:root`      | Default light theme      |
| Dark      | `.dark`      | High-contrast dark mode  |
| Ocean     | `.ocean`     | Blue-tinted variant      |
| Forest    | `.forest`    | Green-tinted variant     |
| Corporate | `.corporate` | Professional blue-purple |

**Token categories:** background, foreground, primary, secondary, accent, muted, card, destructive, error, success, warning, info, ring, input-border, input-bg, disabled, surface, surface-elevated, overlay, radii (`sm`/`md`/`lg`), transitions (`fast`/`normal`/`slow`).

All transitions respect `prefers-reduced-motion: reduce`.

---

## Component Catalog

### 1. Form Layout

#### FormControl

|                    |                                                                           |
| ------------------ | ------------------------------------------------------------------------- |
| **Path**           | `src/components/form-control/`                                            |
| **Purpose**        | Shared layout wrapper: label + children (naked input) + error/helper text |
| **Self-contained** | Yes (this IS the wrapper)                                                 |

**Props:**

| Prop         | Type                   | Default        | Description                          |
| ------------ | ---------------------- | -------------- | ------------------------------------ |
| `label`      | `string`               | —              | Field label text                     |
| `helperText` | `string`               | —              | Hint text below the input            |
| `error`      | `string`               | —              | Error message (overrides helperText) |
| `required`   | `boolean`              | `false`        | Shows required indicator             |
| `disabled`   | `boolean`              | `false`        | Dims the entire control              |
| `size`       | `'sm' \| 'md' \| 'lg'` | `'md'`         | Scales label and text                |
| `fullWidth`  | `boolean`              | `false`        | Stretches to container width         |
| `id`         | `string`               | auto-generated | Base ID for derived IDs              |
| `children`   | `ReactNode`            | —              | The naked input component            |

**Derived IDs:** `${id}-label`, `${id}-error`, `${id}-helper` — used for `aria-labelledby` and `aria-describedby` associations.

---

### 2. Form Inputs (Naked)

These components render **only the interactive control** — no label, no helper text, no error message. They must be wrapped in `FormControl` for complete form fields (or in RHF wrappers at the client layer).

Error border styling is driven by the `aria-invalid` attribute, not an `error` string prop.

---

#### TextField

|                          |                                                |
| ------------------------ | ---------------------------------------------- |
| **Path**                 | `src/components/text-field/`                   |
| **Purpose**              | Single-line input with specialized field types |
| **Requires FormControl** | Yes                                            |

**Props:** Extends `InputHTMLAttributes<HTMLInputElement>`

| Prop             | Type                                                                 | Default      | Description            |
| ---------------- | -------------------------------------------------------------------- | ------------ | ---------------------- |
| `fieldType`      | `'text' \| 'number' \| 'amount' \| 'email' \| 'phone' \| 'password'` | `'text'`     | Input behavior variant |
| `size`           | `'sm' \| 'md' \| 'lg'`                                               | `'md'`       | Height: 32/40/48px     |
| `variant`        | `'outlined' \| 'filled' \| 'contained'`                              | `'outlined'` | Visual style           |
| `startAdornment` | `ReactNode`                                                          | —            | Left-side icon/text    |
| `endAdornment`   | `ReactNode`                                                          | —            | Right-side icon/text   |

**Field type behaviors:**

- `number` — `inputMode="numeric"`, filters non-numeric, allows `-` and `.`
- `amount` — `inputMode="decimal"`, thousand separators on blur, currency symbol
- `password` — Toggle visibility button

---

#### Textarea

|                          |                                                 |
| ------------------------ | ----------------------------------------------- |
| **Path**                 | `src/components/textarea/`                      |
| **Purpose**              | Multi-line text input with optional auto-resize |
| **Requires FormControl** | Yes                                             |

**Props:** Extends `TextareaHTMLAttributes`

| Prop         | Type                                    | Default      | Description             |
| ------------ | --------------------------------------- | ------------ | ----------------------- |
| `size`       | `'sm' \| 'md' \| 'lg'`                  | `'md'`       | Base font/padding size  |
| `variant`    | `'outlined' \| 'filled' \| 'contained'` | `'outlined'` | Visual style            |
| `autoResize` | `boolean`                               | `false`      | Grows with content      |
| `maxRows`    | `number`                                | —            | Cap auto-resize height  |
| `showCount`  | `boolean`                               | `false`      | Character count display |

---

#### Dropdown

|                          |                                                  |
| ------------------------ | ------------------------------------------------ |
| **Path**                 | `src/components/dropdown/`                       |
| **Purpose**              | Single-select dropdown with portal-rendered list |
| **Requires FormControl** | Yes                                              |

**Props:**

| Prop           | Type                                    | Default      | Description                        |
| -------------- | --------------------------------------- | ------------ | ---------------------------------- |
| `options`      | `DropdownOption[]`                      | —            | `{ value: string, label: string }` |
| `value`        | `string`                                | —            | Controlled value                   |
| `defaultValue` | `string`                                | —            | Uncontrolled initial value         |
| `onChange`     | `(value: string) => void`               | —            | Selection handler                  |
| `placeholder`  | `string`                                | —            | Placeholder text                   |
| `size`         | `'sm' \| 'md' \| 'lg'`                  | `'md'`       | Trigger height                     |
| `variant`      | `'outlined' \| 'filled' \| 'contained'` | `'outlined'` | Visual style                       |

**Keyboard:** Enter/Space open, arrows navigate, Home/End jump, type-ahead search.
**ARIA:** `role="combobox"`, `aria-expanded`, `aria-activedescendant`.

---

#### Autocomplete

|                          |                                      |
| ------------------------ | ------------------------------------ |
| **Path**                 | `src/components/autocomplete/`       |
| **Purpose**              | Filterable dropdown with text search |
| **Requires FormControl** | Yes                                  |

**Props:** Same base as Dropdown, plus:

| Prop            | Type                              | Default                 | Description         |
| --------------- | --------------------------------- | ----------------------- | ------------------- |
| `filterFn`      | `(option, inputValue) => boolean` | default substring match | Custom filter logic |
| `noResultsText` | `string`                          | `'No results'`          | Empty state text    |

Matching text is highlighted with `<mark>` tags.
**ARIA:** `role="combobox"`, `aria-autocomplete="list"`, live region for result count.

---

#### DatePicker

|                          |                                                   |
| ------------------------ | ------------------------------------------------- |
| **Path**                 | `src/components/date-picker/`                     |
| **Purpose**              | Date selection with portal-rendered calendar grid |
| **Requires FormControl** | Yes                                               |

**Props:**

| Prop                  | Type                             | Default          | Description           |
| --------------------- | -------------------------------- | ---------------- | --------------------- |
| `value`               | `Date \| null`                   | —                | Controlled date       |
| `onChange`            | `(date: Date \| null) => void`   | —                | Selection handler     |
| `minDate` / `maxDate` | `Date`                           | —                | Date boundaries       |
| `shouldDisableDate`   | `(date: Date) => boolean`        | —                | Custom disable logic  |
| `locale`              | `string`                         | browser default  | Intl locale           |
| `views`               | `('day' \| 'month' \| 'year')[]` | `['day']`        | Available view levels |
| `openTo`              | `'day' \| 'month' \| 'year'`     | first in `views` | Initial view          |
| `clearable`           | `boolean`                        | `false`          | Show clear button     |
| `size`                | `'sm' \| 'md' \| 'lg'`           | `'md'`           | Trigger height        |

**Implementation:** No date library — uses native `Date` + `Intl.DateTimeFormat`.

---

### 3. Form Inputs (Self-Contained)

These components have their label structurally integrated into the control. They manage their own label, error, and description rendering.

---

#### Checkbox

|             |                                                   |
| ----------- | ------------------------------------------------- |
| **Path**    | `src/components/checkbox/`                        |
| **Purpose** | Single checkbox with optional indeterminate state |

**Props:** Extends `InputHTMLAttributes`

| Prop            | Type                   | Default | Description               |
| --------------- | ---------------------- | ------- | ------------------------- |
| `label`         | `string`               | —       | Clickable label text      |
| `description`   | `string`               | —       | Secondary text            |
| `indeterminate` | `boolean`              | `false` | Mixed state (set via ref) |
| `error`         | `string`               | —       | Error message             |
| `size`          | `'sm' \| 'md' \| 'lg'` | `'md'`  | Checkbox dimensions       |

---

#### Radio

|             |                          |
| ----------- | ------------------------ |
| **Path**    | `src/components/radio/`  |
| **Purpose** | Radio group with options |

**Props:**

| Prop                     | Type                         | Default      | Description                                 |
| ------------------------ | ---------------------------- | ------------ | ------------------------------------------- |
| `options`                | `RadioOption[]`              | —            | `{ value, label, description?, disabled? }` |
| `value` / `defaultValue` | `string`                     | —            | Controlled/uncontrolled                     |
| `onChange`               | `(value: string) => void`    | —            | Selection handler                           |
| `orientation`            | `'horizontal' \| 'vertical'` | `'vertical'` | Layout direction                            |
| `variant`                | `'default' \| 'card'`        | `'default'`  | Card variant wraps each option              |
| `error`                  | `string`                     | —            | Error message                               |
| `size`                   | `'sm' \| 'md' \| 'lg'`       | `'md'`       | Option size                                 |

**ARIA:** `role="radiogroup"`, arrow key navigation.

---

#### Toggle

|             |                          |
| ----------- | ------------------------ |
| **Path**    | `src/components/toggle/` |
| **Purpose** | Boolean switch control   |

**Props:** Extends `InputHTMLAttributes`

| Prop          | Type                   | Default | Description       |
| ------------- | ---------------------- | ------- | ----------------- |
| `label`       | `string`               | —       | Label text        |
| `description` | `string`               | —       | Secondary text    |
| `error`       | `string`               | —       | Error message     |
| `size`        | `'sm' \| 'md' \| 'lg'` | `'md'`  | Switch dimensions |

---

#### Slider

|             |                                           |
| ----------- | ----------------------------------------- |
| **Path**    | `src/components/slider/`                  |
| **Purpose** | Single value or range (two thumbs) slider |

**Props:**

| Prop                   | Type                                               | Default        | Description         |
| ---------------------- | -------------------------------------------------- | -------------- | ------------------- |
| `value`                | `number \| [number, number]`                       | —              | Controlled value    |
| `min` / `max` / `step` | `number`                                           | 0 / 100 / 1    | Range parameters    |
| `onChange`             | `(value) => void`                                  | —              | Live update handler |
| `onChangeCommitted`    | `(value) => void`                                  | —              | Fires on release    |
| `marks`                | `boolean \| number[]`                              | —              | Step markers        |
| `markLabels`           | `Record<number, string>`                           | —              | Named marks         |
| `color`                | `'primary' \| 'secondary' \| 'error' \| 'success'` | `'primary'`    | Track color         |
| `valueLabelDisplay`    | `'auto' \| 'on' \| 'off'`                          | `'auto'`       | Tooltip display     |
| `orientation`          | `'horizontal' \| 'vertical'`                       | `'horizontal'` | Layout direction    |
| `label`                | `string`                                           | —              | Accessible label    |
| `size`                 | `'sm' \| 'md' \| 'lg'`                             | `'md'`         | Thumb/track size    |

**Range mode:** Two thumbs with configurable `minDistance` and `disableSwap`.

---

#### StarRating

|             |                                      |
| ----------- | ------------------------------------ |
| **Path**    | `src/components/star-rating/`        |
| **Purpose** | Interactive or read-only star rating |

**Props:**

| Prop                     | Type                      | Default      | Description             |
| ------------------------ | ------------------------- | ------------ | ----------------------- |
| `value` / `defaultValue` | `number`                  | —            | Current rating          |
| `onChange`               | `(value: number) => void` | —            | Rating handler          |
| `count`                  | `number`                  | `5`          | Number of stars         |
| `allowHalf`              | `boolean`                 | `false`      | Half-star increments    |
| `icon`                   | `(props) => ReactNode`    | default star | Custom icon renderer    |
| `readOnly`               | `boolean`                 | `false`      | Non-interactive display |
| `size`                   | `'sm' \| 'md' \| 'lg'`    | `'md'`       | Star dimensions         |

---

### 4. Actions & Navigation

#### Button

|             |                          |
| ----------- | ------------------------ |
| **Path**    | `src/components/button/` |
| **Purpose** | Primary action element   |

**Props:** Extends `ButtonHTMLAttributes`

| Prop                    | Type                                             | Default       | Description              |
| ----------------------- | ------------------------------------------------ | ------------- | ------------------------ |
| `variant`               | `'contained' \| 'outlined' \| 'ghost' \| 'link'` | `'contained'` | Visual style             |
| `size`                  | `'sm' \| 'md' \| 'lg'`                           | `'md'`        | Button height            |
| `fullWidth`             | `boolean`                                        | `false`       | Stretch to container     |
| `loading`               | `boolean`                                        | `false`       | Spinner + disabled state |
| `startIcon` / `endIcon` | `ReactNode`                                      | —             | Icon slots               |

---

#### Menu

|             |                                           |
| ----------- | ----------------------------------------- |
| **Path**    | `src/components/menu/`                    |
| **Purpose** | Dropdown action list from trigger element |

**Props:**

| Prop        | Type                                                         | Default          | Description                                    |
| ----------- | ------------------------------------------------------------ | ---------------- | ---------------------------------------------- |
| `trigger`   | `ReactElement`                                               | —                | Button/element that opens menu                 |
| `items`     | `MenuItemConfig[]`                                           | —                | `{ type, label, onSelect, variant, disabled }` |
| `placement` | `'bottom-start' \| 'bottom-end' \| 'top-start' \| 'top-end'` | `'bottom-start'` | Position                                       |
| `size`      | `'sm' \| 'md' \| 'lg'`                                       | `'md'`           | Item size                                      |

Supports `type: 'separator'` for visual dividers and `variant: 'danger'` for destructive items.

---

#### Tabs

|             |                        |
| ----------- | ---------------------- |
| **Path**    | `src/components/tabs/` |
| **Purpose** | Tab list with panels   |

**Props:**

| Prop                     | Type                         | Default        | Description                            |
| ------------------------ | ---------------------------- | -------------- | -------------------------------------- |
| `items`                  | `TabItem[]`                  | —              | `{ value, label, content, disabled? }` |
| `value` / `defaultValue` | `string`                     | —              | Active tab                             |
| `onChange`               | `(value: string) => void`    | —              | Tab change handler                     |
| `activationMode`         | `'manual' \| 'automatic'`    | `'automatic'`  | Focus vs select                        |
| `orientation`            | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout                                 |
| `keepMounted`            | `boolean`                    | `false`        | Keep inactive panels in DOM            |

---

#### Stepper

|             |                                               |
| ----------- | --------------------------------------------- |
| **Path**    | `src/components/stepper/`                     |
| **Purpose** | Visual step progress indicator (not a wizard) |

**Props:**

| Prop          | Type                         | Default        | Description                          |
| ------------- | ---------------------------- | -------------- | ------------------------------------ |
| `steps`       | `Step[]`                     | —              | `{ label, description?, optional? }` |
| `activeStep`  | `number`                     | —              | Current step index                   |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Layout                               |
| `size`        | `'sm' \| 'md' \| 'lg'`       | `'md'`         | Step circle size                     |

---

#### Sidebar

|             |                                |
| ----------- | ------------------------------ |
| **Path**    | `src/components/sidebar/`      |
| **Purpose** | Collapsible navigation sidebar |

**Props:**

| Prop                             | Type                           | Default | Description              |
| -------------------------------- | ------------------------------ | ------- | ------------------------ |
| `sections`                       | `SidebarSection[]`             | —       | Grouped navigation items |
| `activeId`                       | `string`                       | —       | Active item highlight    |
| `onSelect`                       | `(id: string) => void`         | —       | Item click handler       |
| `collapsed` / `defaultCollapsed` | `boolean`                      | —       | Collapse state           |
| `onCollapsedChange`              | `(collapsed: boolean) => void` | —       | Collapse toggle          |
| `collapsible`                    | `boolean`                      | `true`  | Allow collapse           |
| `header` / `footer`              | `ReactNode`                    | —       | Top/bottom slots         |
| `width`                          | `'sm' \| 'md' \| 'lg'`         | `'md'`  | Expanded width           |

---

#### Breadcrumb

|             |                               |
| ----------- | ----------------------------- |
| **Path**    | `src/components/breadcrumb/`  |
| **Purpose** | Hierarchical navigation trail |

**Props:** Extends `HTMLAttributes<HTMLElement>`

| Prop                  | Type                   | Default | Description                          |
| --------------------- | ---------------------- | ------- | ------------------------------------ |
| `items`               | `BreadcrumbItem[]`     | —       | `{ label, href?, icon?, disabled? }` |
| `separator`           | `ReactNode`            | chevron | Custom separator                     |
| `maxItems`            | `number`               | —       | Collapse middle items                |
| `itemsBeforeCollapse` | `number`               | `1`     | Visible items before ellipsis        |
| `itemsAfterCollapse`  | `number`               | `1`     | Visible items after ellipsis         |
| `size`                | `'sm' \| 'md' \| 'lg'` | `'md'`  | Text/icon size                       |

---

### 5. Disclosure & Overlay

#### Accordion

|             |                                         |
| ----------- | --------------------------------------- |
| **Path**    | `src/components/accordion/`             |
| **Purpose** | Expandable/collapsible content sections |

**Props:**

| Prop                     | Type                     | Default    | Description                                                                |
| ------------------------ | ------------------------ | ---------- | -------------------------------------------------------------------------- |
| `items`                  | `AccordionItem[]`        | —          | Flat API: `{ value, trigger, content }`                                    |
| `children`               | `ReactNode`              | —          | Compound API: `AccordionSection` > `AccordionTrigger` + `AccordionContent` |
| `type`                   | `'single' \| 'multiple'` | `'single'` | One or many open at once                                                   |
| `value` / `defaultValue` | `string \| string[]`     | —          | Open section(s)                                                            |
| `onChange`               | `(value) => void`        | —          | Toggle handler                                                             |

**Animation:** CSS `grid-template-rows: 0fr` to `1fr` transition.

---

#### Modal

|             |                              |
| ----------- | ---------------------------- |
| **Path**    | `src/components/modal/`      |
| **Purpose** | Focused dialog with backdrop |

**Props:**

| Prop                    | Type                                   | Default | Description          |
| ----------------------- | -------------------------------------- | ------- | -------------------- |
| `open`                  | `boolean`                              | —       | Visibility state     |
| `onClose`               | `() => void`                           | —       | Close handler        |
| `title` / `description` | `string`                               | —       | Dialog header        |
| `size`                  | `'sm' \| 'md' \| 'lg' \| 'fullscreen'` | `'md'`  | Max width            |
| `closeOnBackdropClick`  | `boolean`                              | `true`  | Click-outside closes |
| `closeOnEscape`         | `boolean`                              | `true`  | Escape key closes    |

Body scroll locks when open. Focus trap active.

---

#### SidebarDrawer

|             |                                  |
| ----------- | -------------------------------- |
| **Path**    | `src/components/sidebar-drawer/` |
| **Purpose** | Slide-in panel from screen edge  |

**Props:**

| Prop      | Type                         | Default      | Description                 |
| --------- | ---------------------------- | ------------ | --------------------------- |
| `open`    | `boolean`                    | —            | Visibility state            |
| `onClose` | `() => void`                 | —            | Close handler               |
| `mode`    | `'flexible' \| 'fullscreen'` | `'flexible'` | Sizing behavior             |
| `width`   | `string`                     | `'480px'`    | Panel width (flexible mode) |
| `title`   | `string`                     | —            | Drawer header               |
| `side`    | `'left' \| 'right'`          | `'right'`    | Slide direction             |

---

#### Tooltip

|             |                             |
| ----------- | --------------------------- |
| **Path**    | `src/components/tooltip/`   |
| **Purpose** | Hover/focus contextual text |

**Props:**

| Prop        | Type                                     | Default | Description     |
| ----------- | ---------------------------------------- | ------- | --------------- |
| `content`   | `ReactNode`                              | —       | Tooltip text    |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Position        |
| `delayShow` | `number`                                 | `200`   | Show delay (ms) |
| `delayHide` | `number`                                 | `100`   | Hide delay (ms) |
| `children`  | `ReactElement`                           | —       | Trigger element |

---

#### InfoBox

|             |                                     |
| ----------- | ----------------------------------- |
| **Path**    | `src/components/info-box/`          |
| **Purpose** | Status-colored informational banner |

**Props:** Extends `HTMLAttributes<HTMLDivElement>`

| Prop      | Type                                          | Default             | Description            |
| --------- | --------------------------------------------- | ------------------- | ---------------------- |
| `variant` | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'`            | Semantic color         |
| `icon`    | `ReactNode`                                   | default per variant | Custom icon            |
| `title`   | `ReactNode`                                   | —                   | Bold heading           |
| `action`  | `ReactNode`                                   | —                   | Right-side action slot |

Uses `role="alert"` for error/warning, `role="status"` for info/success.

---

### 6. Content & Display

#### ReadMore

|             |                                    |
| ----------- | ---------------------------------- |
| **Path**    | `src/components/read-more/`        |
| **Purpose** | Expandable text with toggle button |

**Props:** Extends `HTMLAttributes<HTMLDivElement>`

| Prop                            | Type      | Default                       | Description          |
| ------------------------------- | --------- | ----------------------------- | -------------------- |
| `maxChars`                      | `number`  | `150`                         | Truncation threshold |
| `readMoreText` / `readLessText` | `string`  | `'Read more'` / `'Read less'` | Button labels        |
| `defaultExpanded`               | `boolean` | `false`                       | Initial state        |

Toggle button hides if content fits within `maxChars`.

---

#### Truncate

|             |                                         |
| ----------- | --------------------------------------- |
| **Path**    | `src/components/truncate/`              |
| **Purpose** | Single or multi-line text with ellipsis |

**Props:** Extends `HTMLAttributes<HTMLDivElement>`

| Prop          | Type                           | Default | Description                            |
| ------------- | ------------------------------ | ------- | -------------------------------------- |
| `children`    | `string`                       | —       | Text content                           |
| `lines`       | `number`                       | `1`     | CSS `line-clamp`                       |
| `maxChars`    | `number`                       | —       | Alternative: character-based           |
| `position`    | `'start' \| 'middle' \| 'end'` | `'end'` | Ellipsis placement                     |
| `showTooltip` | `boolean`                      | `false` | Full text on hover (only if truncated) |

---

#### Chip

|             |                               |
| ----------- | ----------------------------- |
| **Path**    | `src/components/chip/`        |
| **Purpose** | Selectable or dismissible tag |

**Props:** Extends `ButtonHTMLAttributes`

| Prop                    | Type                                                          | Default     | Description       |
| ----------------------- | ------------------------------------------------------------- | ----------- | ----------------- |
| `variant`               | `'filled' \| 'outlined' \| 'soft'`                            | `'filled'`  | Visual style      |
| `color`                 | `'default' \| 'primary' \| 'success' \| 'warning' \| 'error'` | `'default'` | Semantic color    |
| `size`                  | `'sm' \| 'md' \| 'lg'`                                        | `'md'`      | Chip dimensions   |
| `startIcon` / `endIcon` | `ReactNode`                                                   | —           | Icon slots        |
| `selected`              | `boolean`                                                     | —           | Selection state   |
| `dismissible`           | `boolean`                                                     | `false`     | Show close button |
| `onDismiss`             | `() => void`                                                  | —           | Close handler     |

---

#### Progress

|             |                                       |
| ----------- | ------------------------------------- |
| **Path**    | `src/components/progress/`            |
| **Purpose** | Linear or circular progress indicator |

**Props:**

| Prop          | Type                                               | Default          | Description                |
| ------------- | -------------------------------------------------- | ---------------- | -------------------------- |
| `variant`     | `'linear' \| 'circular'`                           | `'linear'`       | Shape                      |
| `mode`        | `'determinate' \| 'indeterminate' \| 'buffer'`     | `'determinate'`  | Behavior                   |
| `value`       | `number`                                           | —                | 0-100 percentage           |
| `bufferValue` | `number`                                           | —                | Buffer track (buffer mode) |
| `color`       | `'primary' \| 'secondary' \| 'error' \| 'success'` | `'primary'`      | Track color                |
| `size`        | `'sm' \| 'md' \| 'lg'`                             | `'md'`           | Bar/circle size            |
| `showLabel`   | `boolean`                                          | `false`          | Center label (circular)    |
| `formatLabel` | `(value: number) => string`                        | `v => \`${v}%\`` | Label formatter            |

---

### 7. Feedback & Notifications

#### Toast

|             |                                |
| ----------- | ------------------------------ |
| **Path**    | `src/components/toast/`        |
| **Purpose** | Imperative notification system |

**Files:** `toast-store.ts` (module-level store), `toast.tsx` (renderer), `index.ts`

**API (imperative — works outside React tree):**

```tsx
import { toast } from '@/components/toast'

toast.success('Saved successfully')
toast.error('Something went wrong')
toast.warning('Check your input')
toast.info('New update available')
toast.custom(<MyComponent />)
```

**`<Toaster />` component** — mounted once in `App.tsx` via portal.

**Architecture:** Module-level store with `useSyncExternalStore`. Exit animation is state-driven (`exiting` flag), not imperative DOM manipulation.

---

### 8. Data

#### Table

|             |                         |
| ----------- | ----------------------- |
| **Path**    | `src/components/table/` |
| **Purpose** | Feature-rich data grid  |

**Files:** `table.tsx`, `table-head.tsx`, `table-row.tsx`, `table-pagination.tsx`, `index.ts`

**Props:** Extends `HTMLAttributes<HTMLTableElement>`

| Prop      | Type                                   | Default     | Description           |
| --------- | -------------------------------------- | ----------- | --------------------- |
| `columns` | `Column<T>[]`                          | —           | Column definitions    |
| `data`    | `T[]`                                  | —           | Row data              |
| `rowKey`  | `keyof T \| ((row: T) => string)`      | —           | Unique row identifier |
| `size`    | `'sm' \| 'md' \| 'lg'`                 | `'md'`      | Row density           |
| `variant` | `'default' \| 'striped' \| 'bordered'` | `'default'` | Visual style          |

**Features:**

| Feature        | Props                                                                             |
| -------------- | --------------------------------------------------------------------------------- |
| Sorting        | `sortBy`, `defaultSortBy`, `onSortChange`                                         |
| Selection      | `selectionMode` (`none`/`single`/`multiple`), `selectedKeys`, `onSelectionChange` |
| Expansion      | `expandable`, `expandedKeys`, `renderDetail`                                      |
| Pagination     | `pagination: { page, pageSize, total, onChange }`                                 |
| Virtualization | `virtualization: { rowHeight, overscan }`                                         |
| Loading        | `loading`, `emptyState`                                                           |

---

## Shared Hooks

| Hook              | Purpose                                          | Used By                                                               |
| ----------------- | ------------------------------------------------ | --------------------------------------------------------------------- |
| `useControllable` | Unified controlled/uncontrolled state management | All form inputs, Radio, Checkbox, Accordion, Tabs, Slider, StarRating |
| `useId`           | Stable auto-generated ID for ARIA associations   | All components needing `id` or derived IDs                            |
| `useClickOutside` | Detect clicks outside an element                 | Dropdown, Autocomplete, DatePicker, Menu                              |
| `useFloating`     | Portal positioning relative to trigger element   | Dropdown, Autocomplete, DatePicker, Menu, Tooltip                     |
| `useFocusTrap`    | Constrain focus within an element                | Modal, Menu, SidebarDrawer, DatePicker                                |
| `useMediaQuery`   | Responsive media query detection                 | Modal, Tooltip, SidebarDrawer, Progress                               |
| `useVirtualizer`  | Virtual scrolling for large lists                | Table                                                                 |

---

## React Hook Form Integration Plan

### Core/Client Layer Separation

The component library is structured as two distinct layers:

```
Core Layer (src/components/)          Client Layer (per-project)
─────────────────────────────         ─────────────────────────────
Pure UI components                    RHF wrappers + app conventions
No form library dependency            Imports from core layer
Controlled/uncontrolled via           Always controlled (by RHF)
  useControllable hook
FormControl + naked inputs            RHF wrappers compose
                                        FormControl + naked input
Used in Storybook, tests,             Used in application forms
  non-form contexts
```

**Why this separation matters:**

1. **Core stays framework-agnostic** — no `react-hook-form` in the dependency tree of the component library. Other form libraries (Formik, TanStack Form, or plain `useState`) can consume the same components.
2. **No dead weight** — Projects that don't use forms (dashboards, read-only views) never load RHF adapter code.
3. **Thin wrappers, not abstractions** — Each RHF wrapper is ~10-20 lines of glue code, not a framework within a framework.

---

### RHF Wrapper Architecture

Each wrapper follows the same pattern:

1. Call `useController({ control, name })` to get `field` and `fieldState`
2. Spread `field` props (`value`, `onChange`, `onBlur`, `ref`) onto the core component
3. Map `fieldState.error?.message` to `FormControl`'s `error` prop
4. Wire `aria-invalid` and `aria-describedby` from the error/helper state
5. Generate a stable `id` for FormControl's derived IDs

```
┌─────────────────────────────────────────────────┐
│  RHF Wrapper (e.g., RHFTextField)               │
│                                                 │
│  ┌─ useController ─────────────────────────┐    │
│  │  field: { value, onChange, onBlur, ref } │    │
│  │  fieldState: { error }                  │    │
│  └─────────────────────────────────────────┘    │
│                                                 │
│  ┌─ FormControl ───────────────────────────┐    │
│  │  label, helperText, error, required     │    │
│  │  id → derives ${id}-label, ${id}-error  │    │
│  │                                         │    │
│  │  ┌─ Naked Input ───────────────────┐    │    │
│  │  │  {...field} spread               │    │    │
│  │  │  aria-invalid={!!error}          │    │    │
│  │  │  aria-describedby={id-error}     │    │    │
│  │  │  + component-specific props      │    │    │
│  │  └─────────────────────────────────┘    │    │
│  └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
```

---

### Components Requiring RHF Wrappers

These are the **naked inputs** + self-contained form controls that need RHF wrappers for form integration:

| Component    | Wrapper Name      | Naked? | Notes                                                   |
| ------------ | ----------------- | ------ | ------------------------------------------------------- |
| TextField    | `RHFTextField`    | Yes    | Spread `field` directly onto `<TextField>`              |
| Textarea     | `RHFTextarea`     | Yes    | Spread `field` directly onto `<Textarea>`               |
| Dropdown     | `RHFDropdown`     | Yes    | Map `field.value`/`field.onChange` to component API     |
| Autocomplete | `RHFAutocomplete` | Yes    | Same as Dropdown mapping                                |
| DatePicker   | `RHFDatePicker`   | Yes    | `field.value` is `Date \| null`, needs schema transform |
| Checkbox     | `RHFCheckbox`     | No     | Map `field.value` to `checked`, self-contained label    |
| Radio        | `RHFRadio`        | No     | Map `field.value`/`onChange` to group API               |
| Toggle       | `RHFToggle`       | No     | Map `field.value` to `checked`                          |
| Slider       | `RHFSlider`       | No     | Direct `value`/`onChange` mapping                       |
| StarRating   | `RHFStarRating`   | No     | Direct `value`/`onChange` mapping                       |

**Naked components** (TextField, Textarea, Dropdown, Autocomplete, DatePicker) get wrapped in `FormControl` inside the RHF wrapper. **Self-contained components** (Checkbox, Radio, Toggle, Slider, StarRating) already render their own label/error, so the wrapper just bridges RHF state.

---

### Components Used Directly (No Wrapper)

These components are not form inputs and are used directly from the core layer:

Button, Menu, Tabs, Stepper, Sidebar, Breadcrumb, Accordion, Modal, SidebarDrawer, Tooltip, InfoBox, ReadMore, Truncate, Chip, Progress, Table, Toast

---

### Wrapper Implementation Reference

**File location:** `src/lib/rhf.tsx` (single file, all wrappers co-located)

#### Naked Input Wrapper (TextField example)

```tsx
import {
    useController,
    type Control,
    type FieldValues,
    type Path,
} from 'react-hook-form'
import { FormControl, type FormControlProps } from '@/components/form-control'
import { TextField, type TextFieldProps } from '@/components/text-field'
import { useId } from '@/hooks/useId'

type RHFTextFieldProps<T extends FieldValues> = {
    control: Control<T>
    name: Path<T>
} & Omit<TextFieldProps, 'value' | 'onChange'> &
    Pick<FormControlProps, 'label' | 'helperText' | 'required' | 'fullWidth'>

export function RHFTextField<T extends FieldValues>({
    control,
    name,
    label,
    helperText,
    required,
    fullWidth,
    size,
    ...rest
}: RHFTextFieldProps<T>) {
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

#### Self-Contained Input Wrapper (Checkbox example)

```tsx
type RHFCheckboxProps<T extends FieldValues> = {
    control: Control<T>
    name: Path<T>
} & Omit<CheckboxProps, 'checked' | 'onChange'>

export function RHFCheckbox<T extends FieldValues>({
    control,
    name,
    ...rest
}: RHFCheckboxProps<T>) {
    const { field, fieldState } = useController({ control, name })
    return (
        <Checkbox
            {...rest}
            checked={!!field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
        />
    )
}
```

#### Custom Value Mapping (DatePicker example)

```tsx
type RHFDatePickerProps<T extends FieldValues> = {
    control: Control<T>
    name: Path<T>
} & Omit<DatePickerProps, 'value' | 'onChange'> &
    Pick<FormControlProps, 'label' | 'helperText' | 'required' | 'fullWidth'>

export function RHFDatePicker<T extends FieldValues>({
    control,
    name,
    label,
    helperText,
    required,
    fullWidth,
    size,
    ...rest
}: RHFDatePickerProps<T>) {
    const { field, fieldState } = useController({ control, name })
    const id = useId(undefined, 'rhf-date-picker')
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
            <DatePicker
                {...rest}
                value={field.value ?? null}
                onChange={(date) => field.onChange(date)}
                id={id}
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

---

### Consumer Usage

Once wrappers are in place, form construction becomes declarative with zero manual wiring:

```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
    RHFTextField,
    RHFTextarea,
    RHFDropdown,
    RHFDatePicker,
    RHFCheckbox,
    RHFRadio,
    RHFToggle,
} from '@/lib/rhf'

const schema = z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email'),
    bio: z.string().max(500).optional(),
    country: z.string().min(1, 'Select a country'),
    dob: z.date({ required_error: 'Date of birth is required' }),
    gender: z.enum(['male', 'female', 'other']),
    newsletter: z.boolean(),
    darkMode: z.boolean(),
})

type FormData = z.infer<typeof schema>

function ProfileForm() {
    const { control, handleSubmit } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: '',
            email: '',
            bio: '',
            country: '',
            dob: undefined,
            gender: undefined,
            newsletter: false,
            darkMode: false,
        },
    })

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <RHFTextField
                control={control}
                name="name"
                label="Full Name"
                required
            />
            <RHFTextField
                control={control}
                name="email"
                label="Email"
                fieldType="email"
                required
            />
            <RHFTextarea
                control={control}
                name="bio"
                label="Bio"
                maxRows={5}
                showCount
            />
            <RHFDropdown
                control={control}
                name="country"
                label="Country"
                options={countries}
                required
            />
            <RHFDatePicker
                control={control}
                name="dob"
                label="Date of Birth"
                required
            />
            <RHFRadio
                control={control}
                name="gender"
                label="Gender"
                options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                ]}
            />
            <RHFCheckbox
                control={control}
                name="newsletter"
                label="Subscribe to newsletter"
            />
            <RHFToggle control={control} name="darkMode" label="Dark mode" />
            <Button type="submit">Save Profile</Button>
        </form>
    )
}
```

**What the consumer gets for free:**

- Validation errors rendered automatically (via `fieldState.error?.message`)
- `aria-invalid` and `aria-describedby` wired to errors
- Labels, helper text, and error layout via FormControl
- Controlled state managed entirely by RHF
- Type-safe `name` prop (autocomplete from schema)

---

### Styling Customization at Client Layer

Three mechanisms for per-project customization:

| Mechanism                           | When to Use                | Example                                                 |
| ----------------------------------- | -------------------------- | ------------------------------------------------------- |
| **Default `className` in wrappers** | Project-wide input styling | `<TextField className={cn('rounded-xl', className)} />` |
| **CSS custom properties**           | Theme-level changes        | Override `--color-input-border` in project CSS          |
| **Per-usage `className`**           | One-off overrides          | `<RHFTextField className="max-w-xs" />`                 |

The wrapper is the natural single point of contact between the core library and the project. Since every form input flows through its wrapper, it's the ideal place to inject project defaults without modifying core components.

---

### Implementation Checklist

| #   | Task                                                      | Status  |
| --- | --------------------------------------------------------- | ------- |
| 1   | Install `react-hook-form` + `@hookform/resolvers` + `zod` | Pending |
| 2   | Create `src/lib/rhf.tsx` barrel file                      | Pending |
| 3   | `RHFTextField` wrapper                                    | Pending |
| 4   | `RHFTextarea` wrapper                                     | Pending |
| 5   | `RHFDropdown` wrapper                                     | Pending |
| 6   | `RHFAutocomplete` wrapper                                 | Pending |
| 7   | `RHFDatePicker` wrapper                                   | Pending |
| 8   | `RHFCheckbox` wrapper                                     | Pending |
| 9   | `RHFRadio` wrapper                                        | Pending |
| 10  | `RHFToggle` wrapper                                       | Pending |
| 11  | `RHFSlider` wrapper                                       | Pending |
| 12  | `RHFStarRating` wrapper                                   | Pending |
| 13  | Example form story in Storybook (full integration demo)   | Pending |
| 14  | Type-safety verification with Zod schema inference        | Pending |
