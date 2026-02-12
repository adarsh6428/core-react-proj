# GetProductInitialData API

## Overview

**Endpoint:** `POST {baseUrl}/productconfig/api/GetProductInitialData`

This is the **product configuration bootstrap API**. It returns the entire schema needed to dynamically render an insurance quotation wizard — form fields, dropdowns, dependencies, coverages, riders, funds — everything. The UI has **zero hardcoded fields**; every form element is driven by this API response.

---

## Request

```json
{
    "productid": 101,
    "prodtype": "PRODUCT",
    "lob": "FIRE",
    "sublob": "CPIP",
    "transactioncode": "ISSU",
    "calcstep": "NBQUOTE",
    "companycode": "COMP001",
    "inforequired": {
        "PRODUCTCOVERAGEMAP": "",
        "PRODUCTCOVERAGERISKMAP": "",
        "PRODUCTRISKITEMMAP": ""
    }
}
```

### Request Fields

| Field             | Type   | Description                                                         |
| ----------------- | ------ | ------------------------------------------------------------------- |
| `productid`       | number | Product ID to fetch configuration for                               |
| `prodtype`        | string | Always `"PRODUCT"`                                                  |
| `lob`             | string | Line of Business — `FIRE`, `LIFE`, `MARINE`, `ENGINEERING`, etc.    |
| `sublob`          | string | Sub-LOB — `CPIP`, `TRAD`, `ULIP`, `MSV`, etc.                       |
| `transactioncode` | string | `ISSU` (Issuance), `ENDO` (Endorsement), `RENW` (Renewal)           |
| `calcstep`        | string | `NBQUOTE` (New Business Quote), `NBPOLICY`, `RNQUOTE`, etc.         |
| `companycode`     | string | Company code from auth config                                       |
| `inforequired`    | object | Optional keys requesting additional data (coverage maps, risk maps) |

### Headers

| Header          | Value                   |
| --------------- | ----------------------- |
| `Content-Type`  | `application/json`      |
| `Authorization` | `Bearer {access_token}` |
| `RegCode`       | `{registration_code}`   |

### cURL

```bash
curl --location 'https://YOUR_BASE_URL/productconfig/api/GetProductInitialData' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer YOUR_TOKEN' \
--header 'RegCode: YOUR_REGCODE' \
--data '{
  "productid": 1,
  "prodtype": "PRODUCT",
  "lob": "FIRE",
  "sublob": "CPIP",
  "transactioncode": "ISSU",
  "calcstep": "NBQUOTE",
  "companycode": "YOUR_COMPANYCODE",
  "inforequired": {
    "PRODUCTCOVERAGEMAP": "",
    "PRODUCTCOVERAGERISKMAP": "",
    "PRODUCTRISKITEMMAP": ""
  }
}'
```

---

## Response Structure

```jsonc
{
  "statusCode": 200,
  "statusMsg": "Success",
  "response": {
    "productid": 101,
    "productname": "Standard Fire Policy",

    "productkeyword":                [...],  // 1. Form field definitions
    "productkeywordvalue":           [...],  // 2. Dropdown options
    "productkeyworddependency":      [...],  // 3. Field visibility rules
    "productkeyworddependencyvalue": [...],  // 4. Dropdown value filtering rules
    "productcoveragemap":            [...],  // 5. Coverage map (premium breakdown)
    "productcoverageriskmap":        [...],  // 6. Coverage-to-risk-item mapping
    "productriskitemmap":            [...],  // 7. Risk item sections (headers)
    "riders":                        [...],  // 8. Riders (Life products)
    "funds":                         [...],  // 9. Funds (ULIP products)
    "productkeyworddatasource":      {...}   // 10. Dynamic lookup tables
  }
}
```

---

## Response Fields — Detailed

### 1. `productkeyword` — Form Field Definitions

Each entry defines one form field in the quotation wizard.

```jsonc
{
    "keyword": "PROPOSER_NAME", // Field ID (used as form data key)
    "keywordcaption": "Proposer Name", // Label text shown on UI
    "keywordtype": "TextBox", // UI widget type
    "keyworddatatype": "string", // Data type for validation
    "keywordsection": "PROPOSERSECTION", // Wizard step/section this belongs to
    "keysequence": 1, // Display order within section
    "ismandatory": true, // Required field (red asterisk *)
    "defaultvalue": "", // Default value or formula (e.g., "@POLICYSTARTDATE + {PR_PT}")
    "parentkeyword": null, // If set, renders nested under parent field
    "inputoroutput": "INPUT", // INPUT = user fills, OUTPUT = engine calculates
    "defaultuibehavior": "SHOW", // Initial visibility: SHOW | HIDE | DISABLE
    "coveragecode": null, // Links field to a coverage (for coverage sections)
    "riskitemcode": null, // Links field to a risk item (for grouping)
    "coverageriskcategory": null, // Sub-grouping within risk items
    "addonstype": null, // "BASE" or "ADDON"
    "maxrepeatercount": null, // If set, field can be repeated N times (multi-item)
    "keyminvalue": null, // Min value validation
    "keymaxvalue": null, // Max value validation
    "minlength": null, // Min string length
    "maxlength": 100, // Max string length
    "regex": null, // Regex pattern validation
    "metadata": null, // JSON string for extra config (icons, colors, fieldtype)
    "chkfieldsource": false, // true = dropdown options from datasource, not keywordvalue
    "fieldvaluedata": null, // Datasource binding config (when chkfieldsource=true)
}
```

#### `keywordtype` to UI Component Mapping

| `keywordtype`          | UI Component                                     | Example                      |
| ---------------------- | ------------------------------------------------ | ---------------------------- |
| `TextBox`              | `<Input type="text">`                            | Proposer Name                |
| `List` (2 Y/N options) | `<YesNoToggle>`                                  | Coverage flag ON/OFF         |
| `List` (3+ options)    | `<Select>` dropdown                              | Occupation, Plan Type        |
| `Decimal`              | `<Input type="number">` with currency formatting | Sum Insured                  |
| `Integer`              | `<Input type="number">` (no decimals)            | Age, Count                   |
| `Date`                 | `<DatePicker>`                                   | Policy Start Date, DOB       |
| `DateRange`            | Read-only date range display                     | "01-Jan-2025 to 31-Dec-2025" |
| `TextArea`             | `<textarea>`                                     | Address, Description         |

**Special rendering via `metadata`:**

- `{ "fieldtype": "gender" }` renders a Gender Selector
- `{ "fieldtype": "calculatedAge" }` renders a read-only age display auto-calculated from DOB

#### `keywordsection` — Wizard Step Grouping

Fields are grouped by `keywordsection` to render in the correct wizard step:

| Section           | Wizard Step     | Description                                                |
| ----------------- | --------------- | ---------------------------------------------------------- |
| `PROPOSERSECTION` | Proposer Info   | Proposer name, address, contact details                    |
| `POLICYSECTION`   | Policy Info     | Policy dates, type, currency                               |
| `COVERAGESECTION` | Coverages       | Coverage flags and sum insured                             |
| `COVERSECTION`    | Coverages       | Coverage section toggles (with metadata for icons, colors) |
| `PREMIUMSECTION`  | Premium         | Premium-related inputs (discount, loading)                 |
| `RIDERS`          | Riders          | Rider selection fields (Life)                              |
| `FUNDSTRATEGY`    | Fund Allocation | Fund strategy selection (ULIP)                             |

#### `fieldvaluedata` — Datasource Binding (when `chkfieldsource: true`)

```jsonc
{
    "fieldvaluecode": "PTPPTMASTER", // Datasource table name
    "fieldvaluesourcetype": "MAPPING", // MAPPING = from datasource, FILTERMAPPING = filter existing values
    "fieldvaluemetadata": {
        "lookup": "col_pr_pt=@PR_PT", // Filter condition: column=@FormFieldReference
        "keywordvalue": "col_pr_ppt", // Column to use as option value
        "keyworddisplay": "display", // Column to use as option display (or "null" = use value)
    },
}
```

- **MAPPING:** Options are dynamically pulled from datasource rows matching the lookup condition
- **FILTERMAPPING:** Existing `keywordvalue` options are filtered to only show values present in the datasource

---

### 2. `productkeywordvalue` — Dropdown Options

Each entry is one option for a `List`-type keyword dropdown.

```jsonc
{
    "keyword": "OCCUPATION", // Which field this option belongs to
    "keywordvalue": "SALARIED", // Value stored in form data
    "keyworddisplay": "Salaried", // Display text shown to user
    "defaultselected": false, // If true, pre-selected on form load
    "keyvalsequence": 1, // Display order (fallback)
    "displaysequence": 1, // Display order (primary, null = use keyvalsequence)
    "metadata": null, // JSON string for extra config
}
```

Options are grouped by `keyword` and sorted by `displaysequence` (null values at end), then `keyvalsequence`.

---

### 3. `productkeyworddependency` — Field Visibility Rules

Controls whether a field is shown or hidden based on another field's current value.

```jsonc
{
    "changedkeyword": "OCCUPATION", // When THIS field changes...
    "changedkeywordvalue": "SALARIED", // ...to THIS value (comma-separated for multiple)...
    "actionedkeyword": "EMPLOYER_NAME", // ...then THIS field...
    "actiontotake": "SHOW", // ...gets SHOW or HIDE
    "operatortype": null, // "AND" / "OR" with expression, "SET" = value only
    "expression": null, // JS expression for complex conditions
}
```

#### Evaluation Logic

Rules are grouped by `changedkeyword`. Across groups, **ALL must pass** (AND). Within a group:

- **SHOW rules:** At least one must match for the field to be visible
- **HIDE rules:** If any match, the field is hidden
- **No rules:** Field is always visible
- **Controlling field is empty:** Dependent field is hidden

#### Example

```
When OCCUPATION = "SALARIED" → SHOW "EMPLOYER_NAME"
When OCCUPATION = "SELF_EMPLOYED" → SHOW "BUSINESS_TYPE"
```

---

### 4. `productkeyworddependencyvalue` — Dropdown Value Filtering Rules

Controls which dropdown options are visible based on another field's value.

```jsonc
{
    "changedkeyword": "VEHICLE_TYPE", // When THIS field changes...
    "changedkeywordvalue": "TWO_WHEELER", // ...to THIS value...
    "actionedkeyword": "VEHICLE_MAKE", // ...in THIS dropdown...
    "actionedkeywordvalue": "HONDA", // ...THIS specific option...
    "actiontotake": "SHOW", // ...gets SHOW or HIDE
    "operatortype": null,
    "expression": null,
}
```

Same SHOW/HIDE logic as field dependencies, but applied per dropdown option instead of per field.

#### Example

```
When VEHICLE_TYPE = "TWO_WHEELER":
  VEHICLE_MAKE dropdown → SHOW: Honda, Yamaha, Suzuki
                        → HIDE: Toyota, Hyundai
```

---

### 5. `productcoveragemap` — Coverage Map (for Premium Breakdown)

Maps coverage codes to display names. Used after premium calculation to show per-coverage premium amounts.

```jsonc
{
    "coveragecode": "SFSP", // Coverage code
    "coveragename": "Standard Fire", // Display name in premium breakdown
    "coverageflag": "Y", // Active flag
    "addontype": "BASE", // "BASE" or "ADDON"
    "coveragegroup": "FIRE", // Grouping
}
```

#### UI: Premium Breakdown Panel

```
+------------------------------------+
| Base Premium            Rs 12,500  |
| > Section Wise Premium (3)         |
|   Standard Fire         Rs  5,000  |  <-- coveragename from map
|   Earthquake            Rs  4,500  |
|   Flood                 Rs  3,000  |
| Net Premium             Rs 12,500  |
| GST (18%)               Rs  2,250  |
| Total Premium           Rs 14,750  |
+------------------------------------+
```

The code looks up `{COVERAGECODE}_PREM` in calculation output and pairs it with `coveragename` for display.

---

### 6. `productcoverageriskmap` — Coverage to Risk Item Mapping

Groups coverages under risk item sections for the coverage selection UI.

```jsonc
{
    "coveragecode": "SFSP",
    "coveragename": "Standard Fire",
    "riskitemcode": "SEC1", // Groups under this risk item section
    "riskitemname": "Section I - Fire",
    "coveragecategory": "STANDARD", // Sub-grouping within section
    "parentcoveragecode": null, // For nested coverages
}
```

---

### 7. `productriskitemmap` — Risk Item Sections (Headers)

Section headers for grouping coverage fields.

```jsonc
{
    "riskitemcode": "SEC1",
    "riskitemname": "Section I - Material Damage", // Section header text
}
```

#### UI: Coverage Selection Step

```
+----------------------------------------------+
| Section I - Material Damage                   |
|  [x] Building Coverage        Rs 50,00,000   |
|  [x] Stock & Furniture        Rs 25,00,000   |
|  [ ] Plant & Machinery                        |
+----------------------------------------------+
| Section II - Consequential Loss               |
|  [ ] Loss of Profit                           |
|  [ ] Loss of Rent                             |
+----------------------------------------------+
```

---

### 8. `riders` — Rider Products (Life Insurance)

Optional add-on policies that can be attached to the base product. Only returned for Life products.

```jsonc
{
    "productid": 201,
    "productname": "Accidental Death Benefit Rider",
    "productuin": "ULXXXXXXXXX",
    "lob": "LIFE",
    "sublob": "TRAD",
    "status": "ACTIVE",
    "prodtype": "RIDER",
}
```

When `riders.length > 0`, a **"Riders"** tab appears in the coverage step. Rider-specific form fields come from keywords with `keywordsection = 'RIDERS'`.

---

### 9. `funds` — Investment Funds (ULIP Products)

Fund options available for allocation in ULIP insurance products.

```jsonc
{
    "fundcode": "EQG001",
    "fundname": "Equity Growth Fund",
    "funduin": "ULXXXXXXXXX",
    "risklevel": "High", // Low | Medium | High
    "fundtype": "Equity", // Equity | Debt | Balanced
    "fmcbasecharge": 1.35, // Fund management charge %
    "guaranteecharge": 0,
    "effectivedatefrom": "2024-01-01",
    "effectivedateto": "2099-12-31",
}
```

#### UI: Fund Allocation Cards

```
+--------------------------------------------------+
| Fund Allocation (Total: 100%)                     |
| +--------------------+  +--------------------+    |
| | [x] Equity Growth  |  | [ ] Debt Secure    |   |
| | Risk: High         |  | Risk: Low          |   |
| | FMC: 1.35%         |  | FMC: 0.50%         |   |
| | Allocation: [60%]  |  | Allocation: [40%]  |   |
| +--------------------+  +--------------------+    |
| [=============================------]  100%  OK   |
+--------------------------------------------------+
```

Fund allocations are stored as `FUND_{FUNDCODE}_ALLOC` keys in form data and transformed to a `FUNDDETAIL` array before saving.

---

### 10. `productkeyworddatasource` — Dynamic Lookup Tables

Large lookup tables for datasource-bound dropdowns. Keyed by datasource name.

```jsonc
{
    "PTPPTMASTER": [
        { "col_pr_pt": "10", "col_pr_ppt": "5", "display": "5 Years" },
        { "col_pr_pt": "10", "col_pr_ppt": "7", "display": "7 Years" },
        { "col_pr_pt": "10", "col_pr_ppt": "10", "display": "10 Years" },
        { "col_pr_pt": "15", "col_pr_ppt": "10", "display": "10 Years" },
        { "col_pr_pt": "15", "col_pr_ppt": "12", "display": "12 Years" },
    ],
}
```

#### How it works

1. A keyword has `chkfieldsource: true` and `fieldvaluedata` with lookup config
2. Lookup condition: `col_pr_pt=@PR_PT` — means filter rows where `col_pr_pt` equals the current form value of `PR_PT`
3. When user selects Policy Term (PR_PT) = 10, the PPT dropdown shows: 5 Years, 7 Years, 10 Years
4. When user selects Policy Term (PR_PT) = 15, the PPT dropdown shows: 10 Years, 12 Years

**Performance:** Datasource is pre-indexed on config load for O(1) lookups with LRU caching (max 200 options per dropdown to prevent UI freeze with large datasets).

---

## Data Flow

```
GetProductInitialData API
    |
    +---> ProductConfigContext (central store, provides useProductConfig() hook)
    |         |
    |         +---> DynamicSectionRenderer (renders ALL form fields dynamically)
    |         |         |-- productkeyword         --> field type, label, validation, sequence
    |         |         |-- productkeywordvalue     --> dropdown options
    |         |         |-- productkeyworddependency       --> show/hide fields
    |         |         |-- productkeyworddependencyvalue  --> filter dropdown options
    |         |         +-- productkeyworddatasource       --> dynamic lookup dropdowns
    |         |
    |         +---> CoveragesStep (coverage toggle sections)
    |         |         |-- productriskitemmap      --> section headers
    |         |         |-- productcoverageriskmap  --> coverage grouping
    |         |         +-- coverageSections        --> metadata (icons, colors, order)
    |         |
    |         +---> PremiumBreakdown (calculation result display)
    |         |         +-- productcoveragemap      --> coverage code to display name
    |         |
    |         +---> Riders tab (Life products)
    |         |         +-- riders[]                --> rider product list
    |         |
    |         +---> FundAllocationCards (ULIP products)
    |                   +-- funds[]                 --> fund cards with risk/allocation
    |
    +---> Wizard step config (which sections appear on which step)
```

---

## Key Source Files

| File                                                           | Purpose                                           |
| -------------------------------------------------------------- | ------------------------------------------------- |
| `src/services/productConfig/api.ts`                            | API call, response mapping                        |
| `src/services/productConfig/types.ts`                          | TypeScript type definitions                       |
| `src/services/productConfig/dependencies.ts`                   | Field visibility & dropdown filtering logic       |
| `src/services/productConfig/datasourceHelpers.ts`              | Dynamic datasource lookup with indexing & caching |
| `src/context/ProductConfigContext.tsx`                         | React context provider for config                 |
| `src/modules/.../shared/components/DynamicSectionRenderer.tsx` | Dynamic form field renderer                       |
| `src/modules/.../shared/components/PremiumBreakdown.tsx`       | Premium breakdown display                         |
| `src/modules/.../life/steps/FundAllocationCards.tsx`           | ULIP fund allocation UI                           |
| `src/constants/api.ts`                                         | API endpoint constants                            |

---

## Summary

This single API call drives the **entire quotation UI** across all lines of business (Fire, Life, Engineering, Marine). The system is fully configurable — adding new fields, changing dropdowns, modifying dependencies, or adding coverages requires **zero code changes**, only backend product configuration updates.
