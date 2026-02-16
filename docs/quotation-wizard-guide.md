# QuotationWizard — Usage Guide

A fully API-driven, multi-step insurance quotation form that dynamically renders fields, dropdowns, visibility rules, and computed values from a backend product configuration — with zero hardcoded field knowledge.

---

## Table of Contents

- [Quick Start](#quick-start)
- [What the Wizard Does For You](#what-the-wizard-does-for-you)
- [Props Reference](#props-reference)
- [Examples](#examples)
    - [Minimal Setup](#1-minimal-setup)
    - [Loading a Saved Draft](#2-loading-a-saved-draft)
    - [Read-Only Mode (View a Quote)](#3-read-only-mode-view-a-quote)
    - [Custom Steps](#4-custom-steps)
    - [Custom Validation](#5-custom-validation)
    - [Replacing Field Components](#6-replacing-field-components)
    - [Replacing the FormControl Wrapper](#7-replacing-the-formcontrol-wrapper)
    - [Overriding a Specific Field](#8-overriding-a-specific-field)
    - [Customizing Step Buttons](#9-customizing-step-buttons)
    - [Changing the Grid Layout](#10-changing-the-grid-layout)
    - [Reacting to Step Changes](#11-reacting-to-step-changes)
    - [Full Real-World Example](#12-full-real-world-example)
- [What You Get Out of the Box](#what-you-get-out-of-the-box)
- [Concepts](#concepts)
    - [How Steps Are Resolved](#how-steps-are-resolved)
    - [How Fields Become Form Controls](#how-fields-become-form-controls)
    - [How Visibility Rules Work](#how-visibility-rules-work)
    - [How Formulas and Computed Fields Work](#how-formulas-and-computed-fields-work)
    - [How Repeater Fields Work](#how-repeater-fields-work)
    - [How Datasource Dropdowns Work](#how-datasource-dropdowns-work)
    - [The Three Levels of Component Customization](#the-three-levels-of-component-customization)
- [Exported Types](#exported-types)
- [Building Custom Step Components](#building-custom-step-components)

---

## Quick Start

```tsx
import {
    QuotationWizard,
    parseProductConfig,
} from '@nvest-solutions/common-react-components'

function QuotationPage() {
    // 1. Fetch the raw API response from GetProductInitialData
    const rawResponse = useProductAPI(productId)

    // 2. Parse it into the format the wizard expects
    const config = parseProductConfig(rawResponse)

    // 3. Render the wizard
    return (
        <QuotationWizard
            config={config}
            wizardConfig={{
                lob: 'FIRE',
                sublob: 'CPIP',
                productId: '123',
                productName: 'Commercial Package Insurance',
                companycode: 'NV',
            }}
            onSubmit={async (formData) => {
                await api.post('/quotations', formData)
            }}
        />
    )
}
```

That's it. The wizard reads the product configuration and renders all the steps, fields, dropdowns, visibility rules, and validation automatically.

---

## What the Wizard Does For You

| Capability                       | Description                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Dynamic field rendering**      | Every field, label, placeholder, and option comes from the API. No hardcoded fields.              |
| **Multi-step navigation**        | Automatic step detection based on LOB, or you provide custom steps. Includes a progress stepper.  |
| **Mandatory field validation**   | Blocks navigation when required visible fields are empty. Highlights error fields.                |
| **Conditional field visibility** | Fields appear/disappear based on other field values (SHOW/HIDE dependency rules from the API).    |
| **Dropdown option filtering**    | Dropdown options are filtered based on other field values (e.g., City options filtered by State). |
| **Computed fields (formulas)**   | Fields whose values are calculated from other fields auto-update when dependencies change.        |
| **Datasource-backed dropdowns**  | Some dropdowns pull options from a tabular dataset, filtered by current form state.               |
| **Repeater field groups**        | Add/edit/remove rows of repeating field groups (e.g., list of beneficiaries).                     |
| **Coverage toggles**             | Toggle coverage types on/off with summary cards. Mandatory coverages are locked.                  |
| **Premium breakdown**            | Displays calculated premium in a formatted breakdown table.                                       |
| **Review step**                  | Auto-generated read-only summary of all entered data with "Edit" links back to each section.      |
| **Save draft**                   | Save button in the header that calls your `onSave` callback with current form data.               |
| **Read-only mode**               | Pass `readOnly` to display all data as plain text (no inputs).                                    |
| **DOB-to-age auto-calculation**  | Date of birth fields automatically compute and set associated age fields.                         |
| **Default values**               | Fields with default values in the config are auto-populated on load.                              |
| **Input sanitization**           | Integer fields allow digits only; decimal fields allow one decimal point.                         |
| **Full component injection**     | Replace any field type, the form wrapper, or individual fields — three levels of customization.   |

---

## Props Reference

### Required Props

| Prop           | Type            | Description                                                                                   |
| -------------- | --------------- | --------------------------------------------------------------------------------------------- |
| `config`       | `ProductConfig` | The parsed product configuration. Get this by calling `parseProductConfig(apiResponse)`.      |
| `wizardConfig` | `WizardConfig`  | Metadata identifying the product: `lob`, `sublob`, `productId`, `productName`, `companycode`. |

### Optional Props

| Prop                   | Type                                               | Default          | Description                                                                                                                              |
| ---------------------- | -------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `steps`                | `StepDefinition[]`                                 | auto-detected    | Override the wizard steps. If not provided, steps are resolved from the LOB or built dynamically from the config.                        |
| `initialFormData`      | `Record<string, string>`                           | `{}`             | Pre-fill the form with values (e.g., loading a saved draft). Keys are field keywords, values are strings.                                |
| `initialStep`          | `number`                                           | first step       | Start the wizard on a specific step ID.                                                                                                  |
| `readOnly`             | `boolean`                                          | `false`          | Render all fields as plain text (view-only mode).                                                                                        |
| `onSubmit`             | `(formData) => Promise<void>`                      | —                | Called when the user clicks Submit on the last step. Receives all form values.                                                           |
| `onSave`               | `(formData) => Promise<void>`                      | —                | Called when the user clicks Save Draft. Receives current form values. Shows a Save button in the header only when this is provided.      |
| `onStepChange`         | `(stepId) => void`                                 | —                | Called every time the wizard navigates to a different step.                                                                              |
| `validateStep`         | `(stepId, formData) => ValidationResult`           | —                | Custom validation that runs after built-in mandatory checks. Return `{ valid: false, errorFields: new Set([...]) }` to block navigation. |
| `fieldComponents`      | `FieldComponentMap`                                | library defaults | Override the component used for specific field types.                                                                                    |
| `formControlComponent` | `ComponentType`                                    | `FormControl`    | Override the label+error wrapper around fields.                                                                                          |
| `renderField`          | `(field, defaultRender) => ReactNode \| undefined` | —                | Per-keyword override. Return a ReactNode to replace a field, or `undefined` to use the default.                                          |
| `columns`              | `2 \| 3 \| 4`                                      | `3`              | Number of columns in the form grid.                                                                                                      |
| `stepButtonConfigs`    | `Record<number, StepButtonConfig>`                 | —                | Customize button labels and visibility per step.                                                                                         |
| `locale`               | `string`                                           | `'en-IN'`        | Locale for currency formatting.                                                                                                          |
| `currency`             | `string`                                           | `'INR'`          | Currency code for premium display.                                                                                                       |
| `className`            | `string`                                           | `''`             | Additional CSS class on the root element.                                                                                                |

---

## Examples

### 1. Minimal Setup

The smallest possible usage — just config, wizard metadata, and a submit handler:

```tsx
<QuotationWizard
    config={parsedConfig}
    wizardConfig={{
        lob: 'FIRE',
        sublob: 'CPIP',
        productId: '42',
        productName: 'Fire Insurance',
        companycode: 'NV',
    }}
    onSubmit={async (formData) => {
        await submitQuotation(formData)
    }}
/>
```

The wizard auto-detects steps based on the LOB and renders everything from the API config.

---

### 2. Loading a Saved Draft

Pass saved form values via `initialFormData` to resume a draft:

```tsx
// Fetch saved draft from your API
const draft = await api.get(`/drafts/${draftId}`)

<QuotationWizard
  config={parsedConfig}
  wizardConfig={wizardConfig}
  initialFormData={draft.formData}       // { PROPOSER_NAME: "John", ... }
  initialStep={draft.lastStepId}         // Resume where they left off
  onSave={async (formData) => {
    await api.put(`/drafts/${draftId}`, { formData })
  }}
  onSubmit={async (formData) => {
    await submitQuotation(formData)
  }}
/>
```

---

### 3. Read-Only Mode (View a Quote)

Display a submitted quotation without any editable inputs:

```tsx
<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    initialFormData={quotation.formData}
    readOnly
/>
```

All fields render as plain text labels with their values.

---

### 4. Custom Steps

Override the auto-detected steps with your own definitions:

```tsx
const mySteps: StepDefinition[] = [
  {
    id: 1,
    key: 'basics',                           // Any unique key
    name: 'Basic Details',                   // Shown in stepper
    sections: ['POLICYBASICINFO'],           // API section names for this step
    category: 'data',
    description: 'Enter policy basics',
  },
  {
    id: 2,
    key: 'coverage',                         // 'coverage' key triggers CoverageStep
    name: 'Coverage',
    sections: ['COVERAGESECTION', 'COVERSECTION'],
    category: 'data',
  },
  {
    id: 3,
    key: 'review',                           // 'review' key triggers ReviewStep
    name: 'Review & Submit',
    sections: [],                            // Review step has no sections of its own
    category: 'process',
  },
]

<QuotationWizard
  config={parsedConfig}
  wizardConfig={wizardConfig}
  steps={mySteps}
  onSubmit={handleSubmit}
/>
```

**Special step keys** — these trigger built-in specialized components:

- `'coverage'` → renders coverage toggle cards + coverage fields
- `'premium'` → renders premium input fields + breakdown table
- `'review'` → renders a read-only summary of all data-category steps

Any other key renders a generic dynamic form using `DynamicSectionRenderer`.

---

### 5. Custom Validation

Add your own validation logic on top of the built-in mandatory field checks:

```tsx
<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    validateStep={(stepId, formData) => {
        // Example: on step 2, enforce minimum sum insured
        if (stepId === 2) {
            const sumInsured = Number(formData.SUM_INSURED || 0)
            if (sumInsured < 100000) {
                return {
                    valid: false,
                    message: 'Sum insured must be at least ₹1,00,000',
                    errorFields: new Set(['SUM_INSURED']),
                }
            }
        }

        // Example: cross-field validation
        if (stepId === 1) {
            const start = new Date(formData.POLICY_START_DATE)
            const end = new Date(formData.POLICY_END_DATE)
            if (end <= start) {
                return {
                    valid: false,
                    message: 'End date must be after start date',
                    errorFields: new Set(['POLICY_END_DATE']),
                }
            }
        }

        return { valid: true }
    }}
    onSubmit={handleSubmit}
/>
```

Your validation runs **after** the built-in mandatory checks pass. If both flag errors, they are merged.

---

### 6. Replacing Field Components

Override the component used for an entire type of field:

```tsx
import { MyFancyDropdown } from './components'
import type { FieldComponentProps } from '@nvest-solutions/common-react-components'

// Your component must accept FieldComponentProps
function MyFancyDropdown({
    value,
    onChange,
    options,
    disabled,
    placeholder,
}: FieldComponentProps) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
        >
            <option value="">{placeholder}</option>
            {options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    )
}

;<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    fieldComponents={{
        select: MyFancyDropdown, // All dropdowns now use your component
        date: MyCustomDatePicker, // All date fields now use your component
        // text, toggle, integer, number — keep defaults
    }}
    onSubmit={handleSubmit}
/>
```

Available field type keys: `text`, `select`, `date`, `toggle`, `integer`, `number`.

The `FieldComponentProps` your component receives:

```typescript
interface FieldComponentProps {
    value: string // Current value (always a string)
    onChange: (value: string) => void // Call this with the new value
    disabled?: boolean
    readOnly?: boolean
    error?: string // Error message (e.g., "Required")
    placeholder?: string // Auto-generated placeholder
    options?: Array<{ label: string; value: string }> // For select/dropdown fields
    min?: number | string // Min value constraint
    max?: number | string // Max value constraint
    minLength?: number
    maxLength?: number
    field: ProductKeyword // Full field definition (for advanced use)
}
```

---

### 7. Replacing the FormControl Wrapper

Override the label/error/required wrapper that surrounds every field:

```tsx
import type { FormControlComponentProps } from '@nvest-solutions/common-react-components'

function MyFormControl({
    label,
    error,
    required,
    id,
    children,
}: FormControlComponentProps) {
    return (
        <div className="my-field-wrapper">
            {label && (
                <label htmlFor={id}>
                    {label}{' '}
                    {required && <span className="text-red-500">*</span>}
                </label>
            )}
            {children}
            {error && <span className="text-red-500 text-sm">{error}</span>}
        </div>
    )
}

;<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    formControlComponent={MyFormControl}
    onSubmit={handleSubmit}
/>
```

---

### 8. Overriding a Specific Field

Use `renderField` to completely customize how one particular field renders:

```tsx
<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    renderField={(field, defaultRender) => {
        // Custom file upload widget for the DOCUMENT_UPLOAD field
        if (field.keyword === 'DOCUMENT_UPLOAD') {
            return <FileUploadWidget label={field.keywordcaption} />
        }

        // Custom address autocomplete for ADDRESS fields
        if (field.keyword === 'PROPOSER_ADDRESS') {
            return <GoogleAddressAutocomplete label={field.keywordcaption} />
        }

        // Return undefined for everything else → uses default rendering
        return undefined
    }}
    onSubmit={handleSubmit}
/>
```

You also receive `defaultRender` — a function that returns the default rendering. This lets you wrap or conditionally modify it:

```tsx
renderField={(field, defaultRender) => {
  // Add a tooltip next to a specific field
  if (field.keyword === 'SUM_INSURED') {
    return (
      <div className="flex items-start gap-2">
        {defaultRender()}
        <Tooltip content="Enter the total value of assets to be insured" />
      </div>
    )
  }
  return undefined
}}
```

---

### 9. Customizing Step Buttons

Control button labels and visibility per step:

```tsx
<QuotationWizard
    config={parsedConfig}
    wizardConfig={wizardConfig}
    stepButtonConfigs={{
        // Step 1: different label, hide back button
        1: {
            nextLabel: 'Proceed to Coverage',
            hidePrevButton: true,
        },
        // Step 3: dynamic — hide Next if sum insured is zero
        3: {
            nextLabel: 'Calculate Premium',
            hideNextButton: (formData) =>
                Number(formData.SUM_INSURED || 0) === 0,
        },
        // Last step: custom submit label
        5: {
            submitLabel: 'Generate Quotation',
        },
    }}
    onSubmit={handleSubmit}
/>
```

`StepButtonConfig` options:

| Property         | Type                               | Description                                         |
| ---------------- | ---------------------------------- | --------------------------------------------------- |
| `nextLabel`      | `string`                           | Custom label for the Next button                    |
| `submitLabel`    | `string`                           | Custom label for the Submit button (last step only) |
| `hideNextButton` | `boolean \| (formData) => boolean` | Hide the Next button (static or conditional)        |
| `hidePrevButton` | `boolean \| (formData) => boolean` | Hide the Previous button (static or conditional)    |

---

### 10. Changing the Grid Layout

Control how many columns the form fields use:

```tsx
// 2-column layout (more spacious)
<QuotationWizard columns={2} ... />

// 3-column layout (default)
<QuotationWizard columns={3} ... />

// 4-column layout (more compact, good for many short fields)
<QuotationWizard columns={4} ... />
```

The grid is responsive: it collapses to 1 column on mobile, 2 on medium screens, and the specified count on large screens.

---

### 11. Reacting to Step Changes

Sync the wizard step with your URL or external state:

```tsx
function QuotationPage() {
    const [searchParams, setSearchParams] = useSearchParams()

    return (
        <QuotationWizard
            config={parsedConfig}
            wizardConfig={wizardConfig}
            initialStep={Number(searchParams.get('step')) || undefined}
            onStepChange={(stepId) => {
                setSearchParams({ step: String(stepId) })
            }}
            onSubmit={handleSubmit}
        />
    )
}
```

---

### 12. Full Real-World Example

Putting it all together — a complete quotation page:

```tsx
import {
    QuotationWizard,
    parseProductConfig,
    type FormValues,
} from '@nvest-solutions/common-react-components'

function FireQuotationPage({ productId }: { productId: string }) {
    const [config, setConfig] = useState<ProductConfig | null>(null)
    const [draft, setDraft] = useState<{
        formData: FormValues
        step: number
    } | null>(null)
    const navigate = useNavigate()

    useEffect(() => {
        async function load() {
            // Fetch product config from API
            const apiResponse = await api.get(`/products/${productId}/config`)
            setConfig(parseProductConfig(apiResponse))

            // Optionally load a saved draft
            const savedDraft = await api
                .get(`/drafts/${productId}`)
                .catch(() => null)
            if (savedDraft) setDraft(savedDraft)
        }
        load()
    }, [productId])

    if (!config) return <LoadingSpinner />

    return (
        <QuotationWizard
            config={config}
            wizardConfig={{
                lob: 'FIRE',
                sublob: 'CPIP',
                productId,
                productName: 'Commercial Package Insurance',
                companycode: 'NV',
            }}
            // Resume draft if available
            initialFormData={draft?.formData}
            initialStep={draft?.step}
            // 3-column layout
            columns={3}
            // Save draft to backend
            onSave={async (formData) => {
                await api.post(`/drafts/${productId}`, { formData })
                toast.success('Draft saved')
            }}
            // Submit the quotation
            onSubmit={async (formData) => {
                const result = await api.post('/quotations', {
                    productId,
                    lob: 'FIRE',
                    formData,
                })
                toast.success('Quotation created')
                navigate(`/quotations/${result.id}`)
            }}
            // Custom validation for the coverage step
            validateStep={(stepId, formData) => {
                if (stepId === 2 && Number(formData.SUM_INSURED) < 100000) {
                    return {
                        valid: false,
                        message: 'Minimum sum insured is ₹1,00,000',
                        errorFields: new Set(['SUM_INSURED']),
                    }
                }
                return { valid: true }
            }}
            // Track step for URL sync
            onStepChange={(stepId) => {
                window.history.replaceState(null, '', `?step=${stepId}`)
            }}
            // Customize submit button text
            stepButtonConfigs={{
                1: { hidePrevButton: true },
            }}
        />
    )
}
```

---

## What You Get Out of the Box

### Built-In Step Types

When the wizard resolves steps automatically, it knows about these specialized renderers:

| Step Key      | What It Renders                                                                |
| ------------- | ------------------------------------------------------------------------------ |
| `'coverage'`  | Coverage toggle cards (enable/disable coverage types) + coverage detail fields |
| `'premium'`   | Premium input fields + a formatted premium breakdown table                     |
| `'review'`    | Read-only summary of all data steps with "Edit" links to jump back             |
| Any other key | A generic form section rendered from the API's field definitions               |

### Built-In Field Types

The wizard maps API field definitions to these UI components automatically:

| Field Configuration                                 | Renders As                        |
| --------------------------------------------------- | --------------------------------- |
| Field with dropdown options                         | **Dropdown** (select)             |
| `keywordtype: 'Date'` or `fielddatatype: 'date'`    | **Date picker**                   |
| `keywordtype: 'YesNo'` or exactly 2 options (Y/N)   | **Toggle switch**                 |
| `fielddatatype: 'integer'`                          | **Text field** (digits only)      |
| `fielddatatype: 'decimal'`, `'float'`, `'currency'` | **Text field** (decimals allowed) |
| Everything else                                     | **Text field**                    |

### Automatic Behaviors

These happen without any configuration:

- **Default values** from the API config are applied when the wizard loads
- **Formula fields** (e.g., `{SUM_INSURED} * 0.01`) auto-recalculate when their dependencies change
- **DOB → Age**: date-of-birth fields automatically compute and set related age fields
- **Error clearing**: errors on a field are automatically cleared when its value changes
- **Mandatory validation**: required visible fields are checked before allowing step navigation
- **Child field indentation**: fields with a `parentkeyword` render indented with a left border, visually grouping them under their parent

---

## Concepts

### How Steps Are Resolved

The wizard figures out which steps to show using this priority:

```
1. You passed `steps` prop?          → Use exactly those steps
2. Known LOB? (FIRE, LIFE, MARI, ENGR)  → Use curated static steps
3. Unknown LOB?                       → Build steps dynamically from the API sections
```

**Dynamic step building** works by:

1. Collecting all API sections that have renderable fields
2. Mapping known section names to standard step groups (e.g., `POLICYBASICINFO` → "Policy Info" step, `COVERAGESECTION` → "Coverage" step)
3. Creating separate steps for any unmapped sections
4. Appending a "Review & Submit" step at the end

### How Fields Become Form Controls

Each field in the API config (a `ProductKeyword`) goes through this pipeline:

```
API keyword definition
  → Is it visible? (check dependency rules against current form state)
  → What UI type? (select, date, toggle, integer, number, or text)
  → What options? (static from config, or dynamic from datasource)
  → What's the current value? (from form state, or computed default)
  → Render using the injected component for that UI type
  → Wrap with FormControl (label, error, required indicator)
```

### How Visibility Rules Work

The API includes dependency rules that control when fields appear. For example:

> "Show PREV_POLICY_NO only when POLICY_TYPE equals RENEWAL"

The wizard evaluates these rules in real-time as the user fills in fields. When you change POLICY_TYPE to "RENEWAL", the PREV_POLICY_NO field appears. Change it to "NEW" and it disappears.

**Rules are AND between groups, OR within a group:**

- If a field has rules from multiple controlling fields, ALL must pass (AND)
- If a field has multiple SHOW rules from the same controlling field, at least one must match (OR)
- If any HIDE rule matches, the field is hidden

The same system also filters dropdown options. For example, the CITY dropdown might only show cities in the selected STATE.

### How Formulas and Computed Fields Work

Fields can have a `defaultvalue` that references other fields:

| Formula                | Meaning                                             |
| ---------------------- | --------------------------------------------------- |
| `@PROPOSER_NAME`       | Copies the string value of PROPOSER_NAME            |
| `{SUM_INSURED} * 0.01` | Multiplies the numeric value of SUM_INSURED by 0.01 |
| `TODAY()`              | Today's date                                        |
| `@START_DATE+1Y`       | START_DATE plus 1 year                              |

When you change a field that's referenced in a formula, the computed field automatically recalculates. For example, if PREMIUM is `{SUM_INSURED} * {RATE}`, changing either SUM_INSURED or RATE will update PREMIUM.

### How Repeater Fields Work

Some fields are "repeaters" — they allow the user to add multiple rows. For example, a BENEFICIARY repeater might let the user add up to 5 beneficiaries, each with NAME, RELATIONSHIP, and SHARE fields.

The wizard stores repeater data as flat keys:

```
BENEFICIARY__count = "2"
BENEFICIARY__0__NAME = "John"
BENEFICIARY__0__RELATIONSHIP = "Spouse"
BENEFICIARY__0__SHARE = "60"
BENEFICIARY__1__NAME = "Jane"
BENEFICIARY__1__RELATIONSHIP = "Child"
BENEFICIARY__1__SHARE = "40"
```

This means repeater data is included in the same `formData` object as everything else — no special handling needed in your `onSubmit` or `onSave` callbacks.

### How Datasource Dropdowns Work

Some dropdowns don't use a fixed list of options. Instead, they pull from a large dataset and filter based on current form values.

For example, a BRANCH dropdown might look up branches where `state = @STATE` — meaning it shows different branch options depending on which state the user selected. This all happens automatically based on the API configuration.

### The Three Levels of Component Customization

You can customize field rendering at three granularity levels:

```
Level 1: fieldComponents   — Replace ALL fields of a type
                              e.g., "all dropdowns use my custom Dropdown"

Level 2: formControlComponent — Replace the wrapper around ALL fields
                                  e.g., "use my own label+error layout"

Level 3: renderField       — Replace ONE specific field by its keyword
                              e.g., "DOCUMENT_UPLOAD uses a file upload widget"
```

**Resolution order:** `renderField` is checked first. If it returns `undefined`, the field falls through to `fieldComponents`. The `formControlComponent` wraps whatever component is used (except toggles, which have their own label).

---

## Exported Types

Everything you might need to import:

```tsx
import {
    // Component
    QuotationWizard,

    // Config transformer
    parseProductConfig,

    // Hook (for custom step components)
    useProductConfig,

    // Types — component props
    type QuotationWizardProps,
    type FieldComponentProps,
    type FieldComponentMap,
    type FormControlComponentProps,

    // Types — data
    type ProductConfig,
    type ProductConfigAPIResponse,
    type ProductKeyword,
    type ProductKeywordValue,
    type CoverageSectionConfig,
    type FieldDependency,
    type ValueDependency,
    type ProductCoverageMap,
    type ProductInfo,

    // Types — wizard
    type FormValues,
    type StepDefinition,
    type StepButtonConfig,
    type ValidationResult,
    type WizardConfig,
} from '@nvest-solutions/common-react-components'
```

---

## Building Custom Step Components

If you need to build a completely custom step component that still integrates with the wizard's data layer, you can use the `useProductConfig` hook:

```tsx
import { useProductConfig } from '@nvest-solutions/common-react-components'

function MyCustomStep({ formData, updateFormData, sections }) {
  const {
    getSectionFields,         // Get fields for your sections
    checkFieldVisibility,     // Check if a field should be visible
    getKeywordOptions,        // Get dropdown options for a field
    getDynamicKeywordOptions, // Get datasource-driven options
    getFieldUIType,           // Determine the UI type
    evaluateFormula,          // Evaluate a formula expression
    getCoverageSections,      // Get coverage toggle configs
    getRepeaterChildFields,   // Get child fields of a repeater
  } = useProductConfig()

  // Use these helpers to build your custom UI
  const fields = getSectionFields(sections)
  const visibleFields = fields.filter(f =>
    checkFieldVisibility(f.keyword, formData)
  )

  return (
    <div>
      {visibleFields.map(field => (
        // Your custom rendering logic
      ))}
    </div>
  )
}
```

Then use it via the `steps` prop and `renderField` for complete control over how that step renders. The `useProductConfig` hook gives you access to all the same helpers the built-in steps use, so you can query fields, check visibility, and resolve options without reimplementing any logic.
