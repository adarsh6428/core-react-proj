# QuotationWizard Component Library Extraction

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Extract the Quotation module from the client app into a reusable `<QuotationWizard />` component in the `@nvest-solutions/common-react-components` library, with three-level component injection for cross-client usage.

**Architecture:** Push-model — library never fetches data. Consumer calls their own API, transforms the response via the exported `parseProductConfig()`, and passes the result as a prop. Internal form state uses plain `useState` (no RHF dependency). Step navigation is internal state with an `onStepChange` callback (no router dependency). Custom field components are injected via a `QuotationContext` that resolves defaults from the library's own TextField/Dropdown/DatePicker/Toggle.

**Tech Stack:** React 19, TypeScript 5.9, Tailwind CSS 4, Vite (lib mode), Storybook 10

**Branch:** `component-library`
**Source:** `main` branch `src/module/quotation/` (~5100 lines, 30+ files)
**Target:** `src/components/quotation-wizard/` on `component-library` branch

---

## Pre-Implementation: Decisions Summary

| Decision            | Choice                                                                   | Rationale                                                |
| ------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| react-hook-form     | **Remove** — use `useState<Record<string,string>>`                       | Zero prod deps; current usage is trivial key-value store |
| react-router        | **Remove** — internal `useState` + `onStepChange` callback               | No router coupling; consumer syncs URL if desired        |
| react-icons         | **Remove** — inline SVG for trash icon                                   | Single icon; no dep needed                               |
| http-client/axios   | **Remove** — export `parseProductConfig()` only                          | Library never fetches; consumer owns API layer           |
| @/config constants  | **Remove** — no API_BASE_URL, API_KEY, REG_CODE                          | Consumer's responsibility                                |
| Currency formatting | **Configurable** — `locale`/`currency` props with `en-IN`/`INR` defaults | Different clients use different currencies               |

---

## Phase 1: Foundation — Types, Services, Config

These files have zero React component dependencies. Copy and adapt.

### Task 1: Create directory structure

**Files:**

- Create: `src/components/quotation-wizard/` and all subdirectories

**Step 1: Create directories**

```bash
# On component-library branch
mkdir -p src/components/quotation-wizard/{components,context,services,config,steps,hooks}
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard
git commit -m "chore(quotation-wizard): scaffold directory structure"
```

---

### Task 2: Copy service types (services/types.ts)

**Files:**

- Create: `src/components/quotation-wizard/services/types.ts`
- Source: `src/module/quotation/services/types.ts` (main branch, 299 lines)

**Step 1: Copy the file verbatim**

No changes needed. This file has zero imports from outside the module. Copy it exactly as-is from `main:src/module/quotation/services/types.ts`.

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/services/types.ts
git commit -m "feat(quotation-wizard): add service types from API schema"
```

---

### Task 3: Copy pure service files

**Files:**

- Create: `src/components/quotation-wizard/services/field-utils.ts`
- Create: `src/components/quotation-wizard/services/helpers.ts`
- Create: `src/components/quotation-wizard/services/dependencies.ts`
- Create: `src/components/quotation-wizard/services/datasource-helpers.ts`
- Create: `src/components/quotation-wizard/services/index.ts`
- Source: `src/module/quotation/services/` (main branch)

**Step 1: Copy all five files verbatim**

These files only import from each other (relative `./types`, `./helpers`, etc.) and have zero external dependencies. Copy them exactly as-is.

Verify: each file's imports should only reference `./types`, `./field-utils`, `./helpers`, `./dependencies`, `./datasource-helpers` — all within the same `services/` directory.

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/services/
git commit -m "feat(quotation-wizard): add pure service modules (field-utils, helpers, dependencies, datasource)"
```

---

### Task 4: Create `parseProductConfig` (from api.ts)

**Files:**

- Create: `src/components/quotation-wizard/services/parse-product-config.ts`
- Source: `src/module/quotation/services/api.ts` (main branch, 294 lines)

**Step 1: Extract `mapAPIResponse` + `buildKeywordIndexes`, remove `fetchProductConfig`**

From `api.ts`, take:

- `mapAPIResponse()` — rename to `parseProductConfig()`, make it `export`
- `buildKeywordIndexes()` — keep as private helper (same file)
- All type imports from `./types`
- The `buildDatasourceIndex` import from `./datasource-helpers`

**Remove:**

- `import { api } from '@/services/http-client'` — gone
- `fetchProductConfig()` function — gone entirely
- The `APIResponse` wrapper type usage — consumer unwraps their own API response

**The exported function signature:**

```typescript
import { buildDatasourceIndex } from './datasource-helpers'
import type {
    CoverageSectionConfig,
    FieldDependency,
    IndexedDatasourceMap,
    ProductConfig,
    ProductConfigAPIResponse,
    ProductKeyword,
    ProductKeywordValue,
    ValueDependency,
} from './types'

/**
 * Transform raw API response into the internal ProductConfig structure.
 * Consumer fetches from their own API, then calls this to parse.
 *
 * @param apiResponse - The `response` field from GetProductInitialData API
 * @returns Fully indexed ProductConfig ready for QuotationWizard
 */
export function parseProductConfig(
    apiResponse: ProductConfigAPIResponse
): ProductConfig {
    // ... exact same body as current mapAPIResponse()
}

// buildKeywordIndexes stays private in same file (no change)
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/services/parse-product-config.ts
git commit -m "feat(quotation-wizard): add parseProductConfig (transform-only, no fetch)"
```

---

### Task 5: Copy wizard types + LOB configs

**Files:**

- Create: `src/components/quotation-wizard/types.ts`
- Create: `src/components/quotation-wizard/config/index.ts`
- Create: `src/components/quotation-wizard/config/fire-config.ts`
- Create: `src/components/quotation-wizard/config/life-config.ts`
- Create: `src/components/quotation-wizard/config/marine-config.ts`
- Create: `src/components/quotation-wizard/config/engineering-config.ts`
- Source: `src/module/quotation/types/index.ts` + `src/module/quotation/config/` (main branch)

**Step 1: Copy `types/index.ts` → `types.ts`**

Copy verbatim. Contains `StepDefinition`, `StepButtonConfig`, `ValidationResult`, `WizardConfig`. No external deps.

**Step 2: Copy all config files**

Copy all five config files. Fix the relative import path for `StepDefinition`:

```typescript
// Before (in LOB config files):
import type { StepDefinition } from '../types'

// After (same — path still works from config/ → parent types.ts):
import type { StepDefinition } from '../types'
```

In `config/index.ts`, fix the import for `field-utils` and `types`:

```typescript
// Before:
import { getAllSections, getSectionFields } from '../services/field-utils'
import type { ProductConfig } from '../services/types'
import type { StepDefinition } from '../types'

// After (same paths — works because directory structure mirrors source):
import { getAllSections, getSectionFields } from '../services/field-utils'
import type { ProductConfig } from '../services/types'
import type { StepDefinition } from '../types'
```

No path changes needed — the directory nesting is identical.

**Step 3: Commit**

```bash
git add src/components/quotation-wizard/types.ts src/components/quotation-wizard/config/
git commit -m "feat(quotation-wizard): add wizard types and LOB step configurations"
```

---

## Phase 2: Context — ProductConfigProvider + QuotationContext

### Task 6: Adapt ProductConfigProvider (remove fetch, accept config as prop)

**Files:**

- Create: `src/components/quotation-wizard/context/product-config-context.ts`
- Create: `src/components/quotation-wizard/context/product-config-provider.tsx`
- Create: `src/components/quotation-wizard/context/use-product-config.ts`
- Create: `src/components/quotation-wizard/context/index.ts`
- Source: `src/module/quotation/context/` (main branch)

**Step 1: Create `product-config-context.ts`**

Same as source, no changes.

**Step 2: Create `use-product-config.ts`**

Same as source, no changes.

**Step 3: Adapt `product-config-provider.tsx`**

Major changes — the provider no longer fetches. It receives `config` as a prop:

```typescript
import { useMemo } from 'react'
import type { ReactNode } from 'react'

// Same service imports as original (paths unchanged)
import { getDynamicKeywordOptions, getDatasourceDependencies, usesDatasource } from '../services/datasource-helpers'
import { checkFieldVisibility, filterKeywordValues, getVisibleDependentFields } from '../services/dependencies'
import type { FieldUIType } from '../services/field-utils'
import {
    getAllSections, getSectionFields, getRootFields, getChildFields,
    getFieldUIType, evaluateFormula, evaluateDefaultValue, isCalculatedAgeField,
} from '../services/field-utils'
import {
    getKeywordsBySection, getAddonFlags, getAddonRelatedFields,
    getRepeaters, getRepeaterChildFields, getKeywordOptions,
    getCoverageFields, getProposerFields, getPolicyFields,
    getHistoryFields, getPageFields,
} from '../services/helpers'
import type { ProductConfig, ProductInfo, ProductKeyword, ProductKeywordValue, CoverageSectionConfig } from '../services/types'

import { ProductConfigContext } from './product-config-context'

// Remove from context type:
// - loading: boolean          ← gone (consumer handles loading)
// - error: string | null      ← gone (consumer handles errors)
// - loadConfig(...)           ← gone (config passed as prop)

export interface ProductConfigContextType {
    config: ProductConfig
    productInfo: ProductInfo
    // ... all helper functions stay the same (getCoverageSections, getSectionFields, etc.)
    // Exact same helper signatures as current — just remove loading/error/loadConfig
}

interface ProductConfigProviderProps {
    config: ProductConfig
    productInfo: ProductInfo
    children: ReactNode
}

export function ProductConfigProvider({ config, productInfo, children }: ProductConfigProviderProps) {
    // No useState for config — it's a prop
    // No loading/error state
    // No loadConfig function
    // No loadingKeyRef

    const helpers = useMemo(() => createHelpers(config), [config])

    const contextValue = useMemo(
        () => ({ config, productInfo, ...helpers }),
        [config, productInfo, helpers]
    )

    return (
        <ProductConfigContext.Provider value={contextValue}>
            {children}
        </ProductConfigContext.Provider>
    )
}

// createHelpers() — exact same as current, no changes
// createEmptyHelpers() — REMOVE (never needed — config is always present)
// calculateAge() — exact same
```

**Key removals:**

- `useState` for config, loading, error — gone
- `loadConfig` callback — gone
- `loadingKeyRef` — gone
- `fetchProductConfig` import — gone
- `createEmptyHelpers` — gone

**Key additions:**

- `ProductConfigProviderProps` with `config` and `productInfo` as required props
- `productInfo` passed as prop instead of derived from loadConfig

**Step 4: Create `context/index.ts` barrel**

```typescript
export { ProductConfigProvider } from './product-config-provider'
export type { ProductConfigContextType } from './product-config-provider'
export { useProductConfig } from './use-product-config'
```

**Step 5: Commit**

```bash
git add src/components/quotation-wizard/context/
git commit -m "feat(quotation-wizard): add ProductConfigProvider (prop-based, no fetch)"
```

---

### Task 7: Create QuotationContext for component injection

**Files:**

- Create: `src/components/quotation-wizard/context/quotation-context.ts`
- Create: `src/components/quotation-wizard/context/use-quotation-context.ts`
- Modify: `src/components/quotation-wizard/context/index.ts`

**Step 1: Define FieldComponentProps and QuotationContext**

```typescript
// quotation-context.ts
import { createContext } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { ProductKeyword } from '../services/types'

/**
 * Unified props contract for all custom field components.
 * Library's default components and consumer overrides both satisfy this interface.
 */
export interface FieldComponentProps {
    value: string
    onChange: (value: string) => void
    disabled?: boolean
    readOnly?: boolean
    error?: string
    placeholder?: string
    /** Dropdown/select options — only populated for select-type fields */
    options?: Array<{ label: string; value: string }>
    /** Min constraint (number or date string) */
    min?: number | string
    /** Max constraint (number or date string) */
    max?: number | string
    minLength?: number
    maxLength?: number
    /** Full field definition — escape hatch for advanced customization */
    field: ProductKeyword
}

/**
 * Props contract for custom FormControl wrapper.
 * Wraps each field with label, error message, and helper text.
 */
export interface FormControlComponentProps {
    label?: string
    error?: string
    helperText?: string
    required?: boolean
    disabled?: boolean
    id?: string
    children: ReactNode
}

/** Map of field type → custom component */
export type FieldComponentMap = Partial<
    Record<
        'text' | 'select' | 'date' | 'toggle' | 'integer' | 'number',
        ComponentType<FieldComponentProps>
    >
>

/** Resolved map — all slots filled (defaults or custom) */
export type ResolvedFieldComponentMap = Required<
    Record<
        'text' | 'select' | 'date' | 'toggle' | 'integer' | 'number',
        ComponentType<FieldComponentProps>
    >
>

export interface QuotationContextValue {
    fieldComponents: ResolvedFieldComponentMap
    formControlComponent: ComponentType<FormControlComponentProps>
    renderField?: (
        field: ProductKeyword,
        defaultRender: () => ReactNode
    ) => ReactNode | undefined
    columns: 2 | 3 | 4
    locale: string
    currency: string
}

export const QuotationContext = createContext<QuotationContextValue | null>(
    null
)
```

**Step 2: Create `use-quotation-context.ts`**

```typescript
import { useContext } from 'react'
import { QuotationContext } from './quotation-context'
import type { QuotationContextValue } from './quotation-context'

export function useQuotationContext(): QuotationContextValue {
    const context = useContext(QuotationContext)
    if (!context) {
        throw new Error(
            'useQuotationContext must be used within a QuotationWizard'
        )
    }
    return context
}
```

**Step 3: Update `context/index.ts`** — add new exports:

```typescript
export { ProductConfigProvider } from './product-config-provider'
export type { ProductConfigContextType } from './product-config-provider'
export { useProductConfig } from './use-product-config'
export { QuotationContext } from './quotation-context'
export type {
    FieldComponentProps,
    FormControlComponentProps,
    FieldComponentMap,
    ResolvedFieldComponentMap,
    QuotationContextValue,
} from './quotation-context'
export { useQuotationContext } from './use-quotation-context'
```

**Step 4: Commit**

```bash
git add src/components/quotation-wizard/context/
git commit -m "feat(quotation-wizard): add QuotationContext for component injection"
```

---

## Phase 3: Field Components — Default Wrappers + Adapted DynamicField

### Task 8: Create default field component wrappers

**Files:**

- Create: `src/components/quotation-wizard/components/default-field-components.tsx`

These thin wrappers bridge the library's own components (TextField, Dropdown, DatePicker, Toggle) to the `FieldComponentProps` contract.

**Step 1: Create the file**

```typescript
/**
 * Default field component wrappers.
 * Bridge library's own components → FieldComponentProps contract.
 * These are used when the consumer does NOT provide custom fieldComponents.
 */
import { DatePicker, Dropdown, TextField, Toggle } from '@/components'
import type { FieldComponentProps } from '../context/quotation-context'

export function DefaultTextField({
    value, onChange, disabled, readOnly, error, placeholder, minLength, maxLength, field,
}: FieldComponentProps) {
    return (
        <TextField
            id={field.keyword}
            fieldType="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            minLength={minLength}
            maxLength={maxLength}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={!!error}
        />
    )
}

export function DefaultNumberField({
    value, onChange, disabled, error, placeholder, min, max, field,
}: FieldComponentProps) {
    return (
        <TextField
            id={field.keyword}
            fieldType="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            min={typeof min === 'number' ? min : undefined}
            max={typeof max === 'number' ? max : undefined}
            disabled={disabled}
            aria-invalid={!!error}
        />
    )
}

export function DefaultSelectField({
    value, onChange, disabled, error, placeholder, options = [], field,
}: FieldComponentProps) {
    return (
        <Dropdown
            id={field.keyword}
            options={options}
            value={value}
            onChange={(val) => onChange(val)}
            disabled={disabled}
            placeholder={placeholder}
            aria-invalid={!!error}
        />
    )
}

export function DefaultDateField({
    value, onChange, disabled, error, min, max, field,
}: FieldComponentProps) {
    const dateValue = value ? new Date(value + 'T00:00:00') : null
    const minDate = min ? new Date(String(min)) : undefined
    const maxDate = max ? new Date(String(max)) : undefined

    return (
        <DatePicker
            id={field.keyword}
            value={dateValue}
            onChange={(date) => {
                if (date) {
                    const y = date.getFullYear()
                    const m = String(date.getMonth() + 1).padStart(2, '0')
                    const d = String(date.getDate()).padStart(2, '0')
                    onChange(`${y}-${m}-${d}`)
                } else {
                    onChange('')
                }
            }}
            disabled={disabled}
            minDate={minDate}
            maxDate={maxDate}
            aria-invalid={!!error}
        />
    )
}

export function DefaultToggleField({
    value, onChange, disabled, error, field,
}: FieldComponentProps) {
    return (
        <Toggle
            id={field.keyword}
            label={field.keywordcaption}
            checked={value === 'Y' || value === 'YES'}
            onChange={(checked) => onChange(checked ? 'Y' : 'N')}
            disabled={disabled}
            error={error}
        />
    )
}
```

> **Note on import path:** Inside the component library, components import from each other via `@/components` (the alias resolves to `src/components`). This needs to import from sibling components, not from the library's own published package.

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/default-field-components.tsx
git commit -m "feat(quotation-wizard): add default field component wrappers for FieldComponentProps contract"
```

---

### Task 9: Adapt DynamicField (component injection + sanitization)

**Files:**

- Create: `src/components/quotation-wizard/components/dynamic-field.tsx`
- Source: `src/module/quotation/components/dynamic-field.tsx` (main branch, 280 lines)

**Key changes:**

1. **Remove** direct imports of `DatePicker, Dropdown, FormControl, TextField, Toggle`
2. **Add** `useQuotationContext()` to resolve components
3. **Keep** sanitization logic (integer digits-only, decimal single-point) — wrap consumer's onChange
4. **Support** `renderField` escape hatch from context
5. **Keep** read-only display logic, `getDisplayValue`, memo wrapper

**Step 1: Rewrite DynamicField**

```typescript
import { FormControl } from '@/components'  // library default FormControl
import { memo, useMemo } from 'react'

import { useQuotationContext } from '../context/use-quotation-context'
import type { FieldUIType } from '../services/field-utils'
import type { ProductKeyword, ProductKeywordValue } from '../services/types'

type FieldOption = Pick<ProductKeywordValue, 'keywordvalue' | 'keyworddisplay'>

export interface DynamicFieldProps {
    field: ProductKeyword
    value: string
    onChange: (value: string) => void
    options?: FieldOption[]
    fieldUIType: FieldUIType
    disabled?: boolean
    error?: string
    readOnly?: boolean
    isVisible?: boolean
}

function DynamicFieldComponent({
    field, value, onChange, options = [], fieldUIType,
    disabled = false, error, readOnly = false, isVisible = true,
}: DynamicFieldProps) {
    const { fieldComponents, formControlComponent: Wrapper, renderField } = useQuotationContext()

    // Map options to {label, value} format for both library and custom components
    const dropdownOptions = useMemo(
        () => options.map((opt) => ({ value: opt.keywordvalue, label: opt.keyworddisplay })),
        [options]
    )

    if (!isVisible) return null

    // Read-only display (unchanged from original)
    if (readOnly) {
        return (
            <div data-keyword={field.keyword}>
                <span className="text-sm text-muted-foreground">{field.keywordcaption}</span>
                <p className="font-medium text-foreground">
                    {getDisplayValue(value, options, fieldUIType)}
                </p>
            </div>
        )
    }

    const label = field.keywordcaption
    const required = field.ismandatory
    const isDisabled = disabled || field.defaultuibehavior?.toUpperCase() === 'DISABLE'

    // ---- Build FieldComponentProps for whichever component we use ----
    const fieldComponentProps = {
        value,
        onChange,  // will be wrapped with sanitization below per type
        disabled: isDisabled,
        readOnly,
        error,
        placeholder: `Enter ${label.toLowerCase()}`,
        options: fieldUIType === 'select' ? dropdownOptions : undefined,
        min: field.keyminvalue,
        max: field.keymaxvalue,
        minLength: field.minlength ?? undefined,
        maxLength: field.maxlength ?? undefined,
        field,
    }

    // ---- renderField escape hatch (Level 3) ----
    if (renderField) {
        const custom = renderField(field, () => renderDefault())
        if (custom !== undefined && custom !== null) return <>{custom}</>
    }

    return renderDefault()

    // ---- Default rendering with component injection ----
    function renderDefault() {
        // Toggle has no FormControl wrapper (it has its own label)
        if (fieldUIType === 'yesno') {
            const ToggleComponent = fieldComponents.toggle
            return (
                <div data-keyword={field.keyword}>
                    <ToggleComponent {...fieldComponentProps} />
                </div>
            )
        }

        // Wrap onChange with sanitization for integer/number types
        let sanitizedProps = { ...fieldComponentProps }
        if (fieldUIType === 'integer') {
            sanitizedProps.onChange = (val: string) => onChange(val.replace(/[^0-9]/g, ''))
            sanitizedProps.placeholder = `Enter ${label.toLowerCase()}`
        } else if (fieldUIType === 'number') {
            sanitizedProps.onChange = (val: string) => {
                const filtered = val.replace(/[^0-9.]/g, '')
                const parts = filtered.split('.')
                const sanitized = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : filtered
                onChange(sanitized)
            }
        } else if (fieldUIType === 'select') {
            sanitizedProps.placeholder = `Select ${label.toLowerCase()}`
        }

        // Resolve component by field type
        const Component = fieldComponents[fieldUIType] ?? fieldComponents.text

        // Use consumer's FormControl or library default
        const WrapperComp = Wrapper

        return (
            <WrapperComp id={field.keyword} label={label} required={required} error={error}>
                <Component {...sanitizedProps} />
            </WrapperComp>
        )
    }
}

// getDisplayValue — unchanged from original
function getDisplayValue(value: string, options: FieldOption[], fieldUIType: FieldUIType): string {
    if (!value) return '-'
    if (fieldUIType === 'yesno') return value === 'Y' || value === 'YES' ? 'Yes' : 'No'
    if (options.length > 0) {
        const opt = options.find((o) => o.keywordvalue === value)
        if (opt) return opt.keyworddisplay
    }
    return value
}

// Memo — unchanged from original
export const DynamicField = memo(DynamicFieldComponent, (prev, next) => {
    return (
        prev.value === next.value &&
        prev.onChange === next.onChange &&
        prev.error === next.error &&
        prev.disabled === next.disabled &&
        prev.isVisible === next.isVisible &&
        prev.readOnly === next.readOnly &&
        prev.fieldUIType === next.fieldUIType &&
        prev.field.keyword === next.field.keyword &&
        prev.options?.length === next.options?.length
    )
})
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/dynamic-field.tsx
git commit -m "feat(quotation-wizard): adapt DynamicField with component injection via QuotationContext"
```

---

### Task 10: Adapt DynamicRepeater (remove react-icons)

**Files:**

- Create: `src/components/quotation-wizard/components/dynamic-repeater.tsx`
- Source: `src/module/quotation/components/dynamic-repeater.tsx` (main branch, 142 lines)

**Step 1: Copy and replace `LuTrash2` with inline SVG**

Only change: replace the import and usage of `LuTrash2`:

```typescript
// REMOVE:
import { LuTrash2 } from 'react-icons/lu'

// REPLACE the <LuTrash2 className="size-4" /> with inline SVG:
<svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
</svg>
```

All other code stays identical. Keep the `Tooltip` import from the component library (use `@/components` path inside library).

```typescript
// Fix import:
// Before: import { Tooltip } from '@nvest-solutions/common-react-components'
// After:
import { Tooltip } from '@/components'
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/dynamic-repeater.tsx
git commit -m "feat(quotation-wizard): adapt DynamicRepeater (inline SVG, no react-icons)"
```

---

### Task 11: Copy DynamicSectionRenderer

**Files:**

- Create: `src/components/quotation-wizard/components/dynamic-section-renderer.tsx`
- Source: `src/module/quotation/components/dynamic-section-renderer.tsx` (main branch, 384 lines)

**Step 1: Copy verbatim**

No changes needed — all imports are relative to the module (`../context`, `../services/field-utils`, `./dynamic-field`, `./dynamic-repeater`). The directory structure mirrors the source.

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/dynamic-section-renderer.tsx
git commit -m "feat(quotation-wizard): add DynamicSectionRenderer"
```

---

## Phase 4: Wizard Engine — BaseQuoteWizard + Steps

### Task 12: Copy small UI components

**Files:**

- Create: `src/components/quotation-wizard/components/section.tsx`
- Create: `src/components/quotation-wizard/components/step-header.tsx`
- Create: `src/components/quotation-wizard/components/wizard-header.tsx`
- Create: `src/components/quotation-wizard/components/wizard-footer.tsx`
- Create: `src/components/quotation-wizard/components/coverage-summary-card.tsx`
- Create: `src/components/quotation-wizard/components/premium-breakdown.tsx`

**Step 1: Copy all six files**

For each file that imports from `@nvest-solutions/common-react-components`, change to internal import:

```typescript
// Before:
import { Button } from '@nvest-solutions/common-react-components'
import { Toggle } from '@nvest-solutions/common-react-components'
import { Progress } from '@nvest-solutions/common-react-components'

// After:
import { Button } from '@/components'
import { Toggle } from '@/components'
import { Progress } from '@/components'
```

Files affected:

- `wizard-header.tsx` — imports `Button`
- `wizard-footer.tsx` — imports `Button`
- `coverage-summary-card.tsx` — imports `Toggle`
- `premium-breakdown.tsx` — no library import (only uses `Section` from `./section`)

`section.tsx` and `step-header.tsx` have no external imports — copy verbatim.

**`premium-breakdown.tsx` — add locale/currency from context:**

Replace the hardcoded `formatCurrency` function:

```typescript
// Before:
function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
    }).format(amount)
}

// After:
import { useQuotationContext } from '../context/use-quotation-context'

// Inside component, add:
const { locale, currency } = useQuotationContext()

// Replace formatCurrency calls with:
function formatCurrency(
    amount: number,
    locale: string,
    currency: string
): string {
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
    }).format(amount)
}
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/{section,step-header,wizard-header,wizard-footer,coverage-summary-card,premium-breakdown}.tsx
git commit -m "feat(quotation-wizard): add wizard UI components (header, footer, section, coverage, premium)"
```

---

### Task 13: Copy step components

**Files:**

- Create: `src/components/quotation-wizard/steps/coverage-step.tsx`
- Create: `src/components/quotation-wizard/steps/premium-step.tsx`
- Create: `src/components/quotation-wizard/steps/review-step.tsx`
- Create: `src/components/quotation-wizard/hooks/use-step-field-handler.ts`
- Create: `src/components/quotation-wizard/hooks/index.ts`
- Create: `src/components/quotation-wizard/steps/index.ts`

**Step 1: Copy hook file**

`use-step-field-handler.ts` — copy verbatim (no external deps).

**Step 2: Copy step files**

For each step component:

1. Replace `import { Button } from '@nvest-solutions/common-react-components'` → `import { Button } from '@/components'` (only in `review-step.tsx`)
2. Remove `ConfigLoadingSpinner` import and usage — the config is guaranteed present (no loading state in library version). Replace:

```typescript
// Before:
if (!config) return <ConfigLoadingSpinner />

// After: (remove entirely — config is always available via prop)
// The ProductConfigProvider guarantees config is non-null
```

All relative imports (`../components/...`, `../context`, `../hooks/...`) remain unchanged — directory structure matches.

**Step 3: Create barrel files**

`hooks/index.ts`:

```typescript
export { useStepFieldHandler } from './use-step-field-handler'
export type {
    StepFieldHandlerConfig,
    StepFieldHandlerResult,
} from './use-step-field-handler'
```

`steps/index.ts`:

```typescript
export { CoverageStep } from './coverage-step'
export { PremiumStep } from './premium-step'
export { ReviewStep } from './review-step'
```

**Step 4: Commit**

```bash
git add src/components/quotation-wizard/steps/ src/components/quotation-wizard/hooks/
git commit -m "feat(quotation-wizard): add step components and hooks"
```

---

### Task 14: Adapt BaseQuoteWizard (remove RHF + react-router)

**Files:**

- Create: `src/components/quotation-wizard/components/base-quote-wizard.tsx`
- Source: `src/module/quotation/components/base-quote-wizard.tsx` (main branch, 434 lines)

This is the biggest adaptation. Two major changes:

**A) Replace react-hook-form with useState:**

```typescript
// REMOVE:
import { useForm } from 'react-hook-form'

// REPLACE these lines:
//   const form = useForm<FormValues>({ defaultValues: initialFormData })
//   const formData = form.watch()
// WITH:
const [formData, setFormData] = useState<FormValues>(initialFormData)
```

**All `form.*` calls must be replaced:**

| Original (RHF)                                     | Replacement (useState)                             |
| -------------------------------------------------- | -------------------------------------------------- |
| `form.watch()`                                     | `formData` (direct reference)                      |
| `form.setValue(key, value)`                        | `setFormData(prev => ({ ...prev, [key]: value }))` |
| `form.setValue(key, value, { shouldDirty: true })` | `setFormData(prev => ({ ...prev, [key]: value }))` |
| `form.getValues()`                                 | `formData`                                         |
| `form.getValues(key)`                              | `formData[key]`                                    |

**In `updateFormData`:** batch all setValue calls into a single `setFormData`:

```typescript
const updateFormData = useCallback(
    (updates: FormValues) => {
        setFormData((prev) => {
            const next = { ...prev }
            const changedKeys = new Set<string>()

            // 1. Apply updates
            for (const [key, value] of Object.entries(updates)) {
                if (value !== undefined) {
                    next[key] = String(value)
                    changedKeys.add(key)
                }
            }

            // 2. Formula re-evaluation
            if (productConfig && formulaDepsRef.current.size > 0) {
                formulaDepsRef.current.forEach((refs, keyword) => {
                    const hasChangedRef = [...refs].some((ref) =>
                        changedKeys.has(ref)
                    )
                    if (!hasChangedRef) return
                    const field = productConfig.keywordMap?.get(keyword)
                    if (!field?.defaultvalue) return
                    try {
                        const result = ctxEvaluateFormula(
                            field.defaultvalue,
                            next
                        )
                        const strResult = String(result)
                        if (
                            strResult &&
                            strResult !== 'undefined' &&
                            strResult !== 'NaN' &&
                            strResult !== next[keyword]
                        ) {
                            next[keyword] = strResult
                        }
                    } catch {
                        /* skip */
                    }
                })
            }

            return next
        })

        // 3. Clear errors for updated fields (outside setFormData to avoid nesting)
        setErrorFields((prev) => {
            const next = new Set(prev)
            let changed = false
            for (const key of Object.keys(updates)) {
                if (next.has(key)) {
                    next.delete(key)
                    changed = true
                }
            }
            return changed ? next : prev
        })
    },
    [productConfig, ctxEvaluateFormula]
)
```

**In `validateCurrentStep`:** replace `form.getValues()` with `formData`:

```typescript
// Before: const values = form.getValues()
// After:  const values = formData
```

**In defaults effect:** replace `form.getValues()` / `form.setValue()`:

```typescript
useEffect(() => {
    if (!productConfig || defaultsApplied.current) return
    defaultsApplied.current = true
    const defaults = getDefaultValues(undefined, formData)
    const updates: FormValues = {}
    Object.entries(defaults).forEach(([key, value]) => {
        if (!formData[key] && value) {
            updates[key] = value
        }
    })
    if (Object.keys(updates).length > 0) {
        setFormData((prev) => ({ ...prev, ...updates }))
    }
}, [productConfig, getDefaultValues]) // Note: removed form from deps
```

**In handleSave / handleSubmit:** replace `form.getValues()`:

```typescript
// Before: await onSave(form.getValues())
// After:  await onSave(formData)
```

**B) Replace react-router with internal state + callbacks:**

```typescript
// REMOVE:
import { useSearchParams } from 'react-router'

// REMOVE these lines:
//   const [searchParams, setSearchParams] = useSearchParams()
//   const currentStepId = parseInt(searchParams.get('step') || ...)

// ADD prop:
interface BaseQuoteWizardProps {
    // ... existing props
    initialStep?: number
    onStepChange?: (stepId: number) => void
}

// REPLACE with:
const [currentStepId, setCurrentStepId] = useState(
    initialStep ?? steps[0]?.id ?? 1
)

// In goToStep:
const goToStep = useCallback(
    (stepId: number) => {
        setCurrentStepId(stepId)
        onStepChange?.(stepId)
        // Note: window.scrollTo removed — consumer handles scroll if needed
    },
    [onStepChange]
)
```

**C) Remove `configLoading` check:**

The library version doesn't have loading state. Remove the loading spinner block:

```typescript
// REMOVE:
if (configLoading) { return <div>...</div> }

// Also REMOVE configLoading from the useProductConfig() destructuring
```

**D) Change `Progress` and `Stepper` imports:**

```typescript
// Before:
import { Progress, Stepper } from '@nvest-solutions/common-react-components'

// After:
import { Stepper } from '@/components'
// Progress is no longer needed (no loading state)
```

**Step 1: Create the adapted file with all changes above.**

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/components/base-quote-wizard.tsx
git commit -m "feat(quotation-wizard): adapt BaseQuoteWizard (useState form state, no router dependency)"
```

---

## Phase 5: Entry Point — QuotationWizard

### Task 15: Create the main QuotationWizard component

**Files:**

- Create: `src/components/quotation-wizard/quotation-wizard.tsx`

This is the public entry point. It:

1. Accepts all public props
2. Resolves defaults for `fieldComponents` and `formControlComponent`
3. Wraps children with `ProductConfigProvider` + `QuotationContext`
4. Resolves steps (curated LOB or dynamic from config)
5. Renders `BaseQuoteWizard` with the `renderStep` function

**Step 1: Create the file**

```typescript
/**
 * QuotationWizard — Reusable, API-driven insurance quotation wizard.
 *
 * Minimal usage:
 *   <QuotationWizard config={parsedConfig} onSubmit={handleSubmit} />
 *
 * Full customization:
 *   <QuotationWizard
 *     config={parsedConfig}
 *     steps={customSteps}
 *     fieldComponents={{ select: MyDropdown }}
 *     formControlComponent={MyFormControl}
 *     renderField={(field, defaultRender) => ...}
 *     onSubmit={handleSubmit}
 *     onSave={handleSaveDraft}
 *     onStepChange={(step) => router.push(`?step=${step}`)}
 *   />
 */
import { FormControl } from '@/components'
import { useMemo, type ReactNode } from 'react'

import { BaseQuoteWizard } from './components/base-quote-wizard'
import {
    DefaultDateField,
    DefaultNumberField,
    DefaultSelectField,
    DefaultTextField,
    DefaultToggleField,
} from './components/default-field-components'
import { DynamicSectionRenderer } from './components/dynamic-section-renderer'
import { Section } from './components/section'
import { StepHeader } from './components/step-header'
import { buildStepsFromConfig, getStepsForLob } from './config'
import {
    ProductConfigProvider,
    QuotationContext,
    type FieldComponentMap,
    type FormControlComponentProps,
    type QuotationContextValue,
    type ResolvedFieldComponentMap,
} from './context'
import type { ProductConfig, ProductInfo } from './services/types'
import { CoverageStep } from './steps/coverage-step'
import { PremiumStep } from './steps/premium-step'
import { ReviewStep } from './steps/review-step'
import type { StepButtonConfig, StepDefinition, ValidationResult, WizardConfig } from './types'

type FormValues = Record<string, string>
type ComponentType<P> = React.ComponentType<P>

// ============================================
// PUBLIC PROPS
// ============================================

export interface QuotationWizardProps {
    /** Parsed product config from parseProductConfig() */
    config: ProductConfig

    /** Wizard metadata (lob, sublob, productId, productName, companycode) */
    wizardConfig: WizardConfig

    /** Override step definitions. If not provided, auto-resolved from LOB or config. */
    steps?: StepDefinition[]

    /** Pre-fill form values (e.g., saved draft) */
    initialFormData?: FormValues

    /** Initial step ID to start on */
    initialStep?: number

    /** Read-only mode — all fields disabled */
    readOnly?: boolean

    // ---- Callbacks ----
    onSubmit?: (formData: FormValues) => Promise<void>
    onSave?: (formData: FormValues) => Promise<void>
    onStepChange?: (stepId: number) => void
    validateStep?: (stepId: number, formData: FormValues) => ValidationResult

    // ---- Component injection (Level 1: by type) ----
    fieldComponents?: FieldComponentMap

    // ---- Component injection (Level 2: FormControl wrapper) ----
    formControlComponent?: ComponentType<FormControlComponentProps>

    // ---- Component injection (Level 3: per-keyword escape hatch) ----
    renderField?: (field: any, defaultRender: () => ReactNode) => ReactNode | undefined

    // ---- Layout ----
    columns?: 2 | 3 | 4

    // ---- Layout overrides ----
    renderHeader?: (props: { title: string; subtitle?: string; onSave?: () => void; isSaving?: boolean }) => ReactNode
    renderFooter?: (props: { onPrev?: () => void; onNext?: () => void; onSubmit?: () => void; currentStep: number; totalSteps: number }) => ReactNode

    /** Per-step button configuration */
    stepButtonConfigs?: Record<number, StepButtonConfig>

    /** Locale for currency formatting (default: 'en-IN') */
    locale?: string

    /** Currency code for premium display (default: 'INR') */
    currency?: string

    className?: string
}

// ============================================
// DEFAULT COMPONENT MAP
// ============================================

const DEFAULT_FIELD_COMPONENTS: ResolvedFieldComponentMap = {
    text: DefaultTextField,
    select: DefaultSelectField,
    date: DefaultDateField,
    toggle: DefaultToggleField,
    integer: DefaultNumberField,
    number: DefaultNumberField,
}

// ============================================
// MAIN COMPONENT
// ============================================

export function QuotationWizard({
    config,
    wizardConfig,
    steps: stepsProp,
    initialFormData,
    initialStep,
    readOnly = false,
    onSubmit,
    onSave,
    onStepChange,
    validateStep,
    fieldComponents,
    formControlComponent,
    renderField,
    columns = 3,
    renderHeader,
    renderFooter,
    stepButtonConfigs,
    locale = 'en-IN',
    currency = 'INR',
    className = '',
}: QuotationWizardProps) {
    // ---- Resolve field component map (merge consumer overrides with defaults) ----
    const resolvedFieldComponents = useMemo<ResolvedFieldComponentMap>(
        () => ({ ...DEFAULT_FIELD_COMPONENTS, ...fieldComponents }),
        [fieldComponents]
    )

    // ---- Build QuotationContext value ----
    const quotationContextValue = useMemo<QuotationContextValue>(
        () => ({
            fieldComponents: resolvedFieldComponents,
            formControlComponent: formControlComponent ?? FormControl,
            renderField,
            columns,
            locale,
            currency,
        }),
        [resolvedFieldComponents, formControlComponent, renderField, columns, locale, currency]
    )

    // ---- Derive ProductInfo from wizardConfig ----
    const productInfo = useMemo<ProductInfo>(
        () => ({
            productId: config.productId,
            productName: config.productName || wizardConfig.productName,
            lob: wizardConfig.lob,
            sublob: wizardConfig.sublob,
        }),
        [config, wizardConfig]
    )

    // ---- Resolve steps ----
    const steps = useMemo(() => {
        if (stepsProp) return stepsProp
        const curated = getStepsForLob(wizardConfig.lob)
        if (curated) return curated
        return buildStepsFromConfig(config)
    }, [stepsProp, wizardConfig.lob, config])

    // ---- renderStep: maps step key → component ----
    const renderStep = (
        stepId: number,
        formData: FormValues,
        updateFormData: (updates: FormValues) => void,
        errorFields: Set<string>,
        setCurrentStep: (step: number) => void,
        stepReadOnly?: boolean,
    ): ReactNode => {
        const step = steps.find((s) => s.id === stepId)
        if (!step) return null

        const { key, sections } = step

        switch (key) {
            case 'coverage':
                return (
                    <CoverageStep
                        formData={formData}
                        updateFormData={updateFormData}
                        errorFields={errorFields}
                        readOnly={stepReadOnly}
                        sections={sections}
                    />
                )
            case 'premium':
                return (
                    <PremiumStep
                        formData={formData}
                        updateFormData={updateFormData}
                        errorFields={errorFields}
                        readOnly={stepReadOnly}
                        sections={sections}
                    />
                )
            case 'review':
                return (
                    <ReviewStep
                        formData={formData}
                        updateFormData={updateFormData}
                        onEditStep={setCurrentStep}
                        steps={steps}
                        readOnly={stepReadOnly}
                    />
                )
            default:
                return (
                    <div className="space-y-4">
                        <StepHeader title={step.name} subtitle={step.description} />
                        <Section title={step.name}>
                            <DynamicSectionRenderer
                                sections={sections}
                                values={formData}
                                onChange={(kw, val) => updateFormData({ [kw]: val })}
                                onBatchChange={updateFormData}
                                columns={columns}
                                errorFields={errorFields}
                                readOnly={stepReadOnly}
                            />
                        </Section>
                    </div>
                )
        }
    }

    return (
        <ProductConfigProvider config={config} productInfo={productInfo}>
            <QuotationContext.Provider value={quotationContextValue}>
                <div className={className}>
                    <BaseQuoteWizard
                        config={wizardConfig}
                        steps={steps}
                        initialFormData={initialFormData}
                        initialStep={initialStep}
                        renderStep={renderStep}
                        validateStep={validateStep}
                        onSave={onSave}
                        onSubmit={onSubmit}
                        onStepChange={onStepChange}
                        stepButtonConfigs={stepButtonConfigs}
                        readOnly={readOnly}
                        renderHeader={renderHeader}
                        renderFooter={renderFooter}
                    />
                </div>
            </QuotationContext.Provider>
        </ProductConfigProvider>
    )
}
```

**Step 2: Commit**

```bash
git add src/components/quotation-wizard/quotation-wizard.tsx
git commit -m "feat(quotation-wizard): add QuotationWizard entry component with full customization API"
```

---

### Task 16: Create barrel exports

**Files:**

- Create: `src/components/quotation-wizard/index.ts`
- Modify: `src/components/index.ts` (component library barrel)
- Modify: `src/lib.ts` (library entry)

**Step 1: Create `quotation-wizard/index.ts`**

```typescript
// Component
export { QuotationWizard } from './quotation-wizard'
export type { QuotationWizardProps } from './quotation-wizard'

// Config transformer
export { parseProductConfig } from './services/parse-product-config'

// Hook (for consumers building custom step components)
export { useProductConfig } from './context/use-product-config'

// Public types — component contracts
export type {
    FieldComponentProps,
    FieldComponentMap,
    FormControlComponentProps,
} from './context/quotation-context'

// Public types — data types
export type {
    ProductConfig,
    ProductConfigAPIResponse,
    ProductKeyword,
    ProductKeywordValue,
    CoverageSectionConfig,
    FieldDependency,
    ValueDependency,
    ProductCoverageMap,
    ProductInfo,
} from './services/types'

// Public types — wizard types
export type {
    StepDefinition,
    StepButtonConfig,
    ValidationResult,
    WizardConfig,
} from './types'
```

**Step 2: Add to `src/components/index.ts`**

Append to the existing barrel file:

```typescript
// QuotationWizard
export {
    QuotationWizard,
    parseProductConfig,
    useProductConfig,
} from './quotation-wizard'
export type {
    QuotationWizardProps,
    FieldComponentProps,
    FieldComponentMap,
    FormControlComponentProps,
    ProductConfig,
    ProductConfigAPIResponse,
    ProductKeyword,
    ProductKeywordValue,
    CoverageSectionConfig,
    StepDefinition,
    StepButtonConfig,
    ValidationResult,
    WizardConfig,
    ProductInfo,
} from './quotation-wizard'
```

**Step 3: `src/lib.ts` — no change needed**

`src/lib.ts` already re-exports everything from `./components`, so the new exports are automatically included.

**Step 4: Commit**

```bash
git add src/components/quotation-wizard/index.ts src/components/index.ts
git commit -m "feat(quotation-wizard): add barrel exports to component library"
```

---

## Phase 6: Build & Integration

### Task 17: Update build configuration

**Files:**

- Modify: `package.json` — update size limits
- Modify: `vite.config.lib.ts` — potentially no changes needed

**Step 1: Update size limits**

The quotation wizard adds ~5000 lines. Estimate ~15-20KB gzipped additional JS. Update the JS size limit:

```json
"size-limit": [
    { "path": "dist/common-react-components.js", "limit": "75 kB", "gzip": true },
    { "path": "dist/common-react-components.css", "limit": "15 kB", "gzip": true }
]
```

> Note: CSS limit stays the same — the wizard uses Tailwind utilities already in the bundle.

**Step 2: Verify build**

```bash
npm run build
```

Expected: build succeeds, types generated, no errors.

**Step 3: Check for import resolution errors**

If any `@/components` imports fail, check the alias configuration in `vite.config.lib.ts`. The `@` alias should resolve to `src/`, and imports like `import { Button } from '@/components'` should resolve to `src/components/button/index.ts`.

**Step 4: Commit**

```bash
git add package.json
git commit -m "chore(quotation-wizard): update size limits for new component"
```

---

### Task 18: Build verification and type-check

**Step 1: Run TypeScript type-check**

```bash
npx tsc --noEmit
```

Expected: no errors. Fix any type issues.

**Step 2: Run build**

```bash
npm run build
```

Expected: `dist/` generated with `.js`, `.css`, `.d.ts` files.

**Step 3: Inspect generated types**

```bash
# Verify QuotationWizard and parseProductConfig are in the .d.ts output
grep -l "QuotationWizard" dist/*.d.ts
grep -l "parseProductConfig" dist/*.d.ts
```

**Step 4: Commit if any fixes were needed**

---

### Task 19: Write Storybook story

**Files:**

- Create: `src/components/quotation-wizard/quotation-wizard.stories.tsx`

**Step 1: Create a basic story with mock data**

The story needs mock product config data. Create a minimal mock:

```typescript
import type { Meta, StoryObj } from '@storybook/react-vite'
import { QuotationWizard } from './quotation-wizard'
import type { ProductConfig } from './services/types'
import type { WizardConfig } from './types'

const mockWizardConfig: WizardConfig = {
    lob: 'DEMO',
    sublob: 'DEMO',
    productId: '1',
    productName: 'Demo Product',
    companycode: 'DEMO',
}

const mockConfig: ProductConfig = {
    productId: 1,
    productName: 'Demo Product',
    keywords: [
        {
            keyword: 'PROPOSER_NAME',
            keywordcaption: 'Proposer Name',
            keywordtype: 'String',
            keywordsection: 'POLICYBASICINFO',
            keysequence: 1,
            ismandatory: true,
        },
        {
            keyword: 'POLICY_START_DATE',
            keywordcaption: 'Policy Start Date',
            keywordtype: 'Date',
            keywordsection: 'POLICYBASICINFO',
            keysequence: 2,
            ismandatory: true,
        },
        {
            keyword: 'SUM_INSURED',
            keywordcaption: 'Sum Insured',
            keywordtype: 'Decimal',
            keywordsection: 'COVERAGESECTION',
            keysequence: 1,
            ismandatory: true,
        },
        {
            keyword: 'POLICY_TYPE',
            keywordcaption: 'Policy Type',
            keywordtype: 'List',
            keywordsection: 'POLICYBASICINFO',
            keysequence: 3,
            ismandatory: true,
        },
    ],
    keywordValues: {
        POLICY_TYPE: [
            {
                keyword: 'POLICY_TYPE',
                keywordvalue: 'NEW',
                keyworddisplay: 'New Policy',
                defaultselected: true,
                keyvalsequence: 1,
            },
            {
                keyword: 'POLICY_TYPE',
                keywordvalue: 'RENEWAL',
                keyworddisplay: 'Renewal',
                defaultselected: false,
                keyvalsequence: 2,
            },
        ],
    },
    fieldDependencies: [],
    valueDependencies: [],
    coverageSections: {},
    coverageMap: [],
    coverageRiskMap: [],
    riskItemMap: [],
    riders: [],
    funds: [],
    datasource: {},
}

const meta = {
    title: 'Composite/QuotationWizard',
    component: QuotationWizard,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
} satisfies Meta<typeof QuotationWizard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        config: mockConfig,
        wizardConfig: mockWizardConfig,
        onSubmit: async (data) => {
            console.log('Submit:', data)
            alert('Submitted! Check console for data.')
        },
    },
}

export const WithCustomSteps: Story = {
    args: {
        ...Default.args,
        steps: [
            {
                id: 1,
                key: 'policyinfo',
                name: 'Policy Info',
                sections: ['POLICYBASICINFO'],
                category: 'data',
            },
            {
                id: 2,
                key: 'coverage',
                name: 'Coverage',
                sections: ['COVERAGESECTION'],
                category: 'data',
            },
            {
                id: 3,
                key: 'review',
                name: 'Review',
                sections: [],
                category: 'process',
            },
        ],
    },
}

export const ReadOnly: Story = {
    args: {
        ...Default.args,
        readOnly: true,
        initialFormData: {
            PROPOSER_NAME: 'John Doe',
            POLICY_START_DATE: '2026-03-01',
            SUM_INSURED: '500000',
            POLICY_TYPE: 'NEW',
        },
    },
}
```

**Step 2: Run Storybook**

```bash
npm run storybook
```

Verify the story renders and the wizard is interactive.

**Step 3: Commit**

```bash
git add src/components/quotation-wizard/quotation-wizard.stories.tsx
git commit -m "feat(quotation-wizard): add Storybook stories with mock data"
```

---

## Phase 7: Back-port Client Usage

### Task 20: Update client app to use library component

**Files (on `main` branch):**

- Modify: `src/module/quotation/quotation.tsx` — use `<QuotationWizard />` from library
- Delete: `src/module/quotation/components/` — replaced by library
- Delete: `src/module/quotation/services/` — replaced by library
- Delete: `src/module/quotation/context/` — replaced by library
- Delete: `src/module/quotation/config/` — replaced by library
- Delete: `src/module/quotation/steps/` — replaced by library
- Delete: `src/module/quotation/hooks/` — replaced by library
- Delete: `src/module/quotation/wizards/` — replaced by library
- Keep: `src/module/quotation/constants.ts` — client-specific config
- Keep: `src/module/quotation/types/index.ts` — may re-export from library

> **Important:** This task should only be done AFTER the library is published and installed. Plan but don't execute yet.

**The client's quotation page becomes ~30 lines:**

```typescript
// src/module/quotation/quotation.tsx
import { QuotationWizard, parseProductConfig } from '@nvest-solutions/common-react-components'
import type { ProductConfig, WizardConfig } from '@nvest-solutions/common-react-components'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

import { api } from '@/services/http-client'
import { ACTIVE_PRODUCT } from './constants'

export default function Quotation() {
    const [config, setConfig] = useState<ProductConfig | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [searchParams, setSearchParams] = useSearchParams()

    const wizardConfig: WizardConfig = {
        lob: ACTIVE_PRODUCT.lob,
        sublob: ACTIVE_PRODUCT.sublob,
        productId: ACTIVE_PRODUCT.productId,
        productName: ACTIVE_PRODUCT.productName,
        companycode: ACTIVE_PRODUCT.companycode,
    }

    useEffect(() => {
        api.post('/productconfig/api/GetProductInitialData', {
            productid: ACTIVE_PRODUCT.productId,
            riderid: '0',
            prodtype: 'PRODUCT',
            lob: ACTIVE_PRODUCT.lob,
            sublob: ACTIVE_PRODUCT.sublob,
            transactioncode: 'ISSU',
            calcstep: 'NBQUOTE',
            companycode: ACTIVE_PRODUCT.companycode,
            fkkeywordgroupid: '',
        }).then((res) => {
            setConfig(parseProductConfig(res.data.response))
        }).catch((err) => {
            setError(err.message)
        })
    }, [])

    if (error) return <div className="text-destructive p-6">{error}</div>
    if (!config) return <div className="p-6">Loading...</div>

    return (
        <div className="mx-auto max-w-6xl px-4 py-6">
            <QuotationWizard
                config={config}
                wizardConfig={wizardConfig}
                initialStep={parseInt(searchParams.get('step') || '1', 10)}
                onStepChange={(step) => setSearchParams({ step: String(step) }, { replace: true })}
                onSubmit={async (formData) => {
                    console.log('Submit:', formData)
                }}
            />
        </div>
    )
}
```

---

## Summary — File Count & Effort

| Phase                                   | Files         | Effort                                                                               |
| --------------------------------------- | ------------- | ------------------------------------------------------------------------------------ |
| 1: Foundation (types, services, config) | 12 files      | Mostly copy, 1 adaptation (api.ts)                                                   |
| 2: Context (providers)                  | 6 files       | 1 major adaptation (ProductConfigProvider), 2 new files (QuotationContext)           |
| 3: Field Components                     | 4 files       | 1 new file (default wrappers), 2 adaptations (DynamicField, DynamicRepeater), 1 copy |
| 4: Wizard + Steps                       | 10 files      | 1 major adaptation (BaseQuoteWizard), 6 minor adaptations (import paths)             |
| 5: Entry Point                          | 3 files       | 1 new file (QuotationWizard), 2 barrel updates                                       |
| 6: Build & Integration                  | 2 files       | Config + story                                                                       |
| **Total**                               | **~37 files** | **3 major adaptations, 5 new files, rest are copies with import fixes**              |

---

## Dependency Checklist

Before each phase, verify:

- [ ] Phase 1: No dependencies — pure TypeScript, zero React
- [ ] Phase 2: Depends on Phase 1 (services/types imports)
- [ ] Phase 3: Depends on Phase 2 (context imports) + library components (TextField, Dropdown, etc.)
- [ ] Phase 4: Depends on Phase 3 (DynamicField, DynamicSectionRenderer)
- [ ] Phase 5: Depends on Phase 4 (BaseQuoteWizard, steps)
- [ ] Phase 6: Depends on Phase 5 (everything assembled)
