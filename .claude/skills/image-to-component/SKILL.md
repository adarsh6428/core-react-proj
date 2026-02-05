---
name: image-to-component
description: Analyze a screenshot or design mockup and create an implementation plan. Use when converting designs to code.
disable-model-invocation: true
user-invocable: true
argument-hint: [image-path or paste image]
---

# Image to Component

Analyzes UI screenshots/mockups and provides implementation guidance.

## Usage

```
/image-to-component                    # Then paste/attach image
/image-to-component ./designs/card.png # Analyze specific file
```

---

## Workflow

### Step 1: Validate Image Input

**Check image is provided and valid:**

| Condition                  | Action                                                                       |
| -------------------------- | ---------------------------------------------------------------------------- |
| No image provided          | STOP: "Please provide an image (paste, drag-drop, or file path)"             |
| Invalid format             | STOP: "Unsupported format. Use: PNG, JPG, JPEG, WebP, GIF"                   |
| Image too small (<100px)   | WARN: "Image is very small. Analysis may be limited."                        |
| Image corrupted/unreadable | STOP: "Cannot read image. Please provide a valid file."                      |
| Screenshot of code         | STOP: "This appears to be code, not UI. This skill analyzes visual designs." |

### Step 2: Initial Analysis

Examine the image and identify:

```
┌─────────────────────────────────────────────────────────────┐
│                     VISUAL ANALYSIS                          │
├─────────────────────────────────────────────────────────────┤
│  1. Overall Layout                                          │
│     - Page type (form, dashboard, landing, list, detail)    │
│     - Layout structure (sidebar, header, grid, flex)        │
│     - Responsive hints (mobile/tablet/desktop)              │
│                                                             │
│  2. UI Components Detected                                  │
│     - Buttons, inputs, cards, modals, etc.                  │
│     - Navigation elements                                   │
│     - Data display (tables, lists, charts)                  │
│                                                             │
│  3. Visual Styling                                          │
│     - Color palette (primary, secondary, accent)            │
│     - Typography (headings, body, sizes)                    │
│     - Spacing patterns                                      │
│     - Border radius, shadows                                │
│                                                             │
│  4. Interactive Elements                                    │
│     - Clickable areas                                       │
│     - Form inputs                                           │
│     - State indicators (hover, active, disabled)            │
└─────────────────────────────────────────────────────────────┘
```

### Step 3: Clarify Ambiguities

Ask user about unclear aspects:

| Ambiguity                 | Question                                                     |
| ------------------------- | ------------------------------------------------------------ |
| Multiple screens in image | "Which screen should I implement first?"                     |
| Unclear text content      | "I can't read the text clearly. What does [area] say?"       |
| Animation implied         | "Should [element] have animation? Describe the interaction." |
| Theme unclear             | "Is this light mode, dark mode, or should it support both?"  |
| Responsive behavior       | "How should this adapt on mobile/tablet?"                    |
| State variations          | "What happens when [button] is hovered/clicked/disabled?"    |

### Step 4: Search Existing Codebase

Before creating new components, check what exists:

```bash
# Search for similar components
ls src/components/

# Check for existing patterns
grep -r "className.*card" src/
grep -r "Button" src/components/
```

**Output:**

| Finding                  | Recommendation                                                  |
| ------------------------ | --------------------------------------------------------------- |
| Similar component exists | "Found existing `Card` component. Recommend extending/reusing." |
| Partial match            | "Found `BaseButton`. New variant could extend this."            |
| No match                 | "No existing match. Will propose new component structure."      |

### Step 5: Component Breakdown

Present the implementation plan:

```
## Implementation Plan

### Components Identified

1. **ProductCard** (New)
   - Location: `src/components/product-card/`
   - Props: `image`, `title`, `price`, `onAddToCart`
   - Complexity: ~80 lines

2. **PriceTag** (New - extracted)
   - Location: `src/components/price-tag/`
   - Props: `amount`, `currency`, `discount?`
   - Complexity: ~30 lines

3. **Button** (Existing)
   - Reuse with `variant="primary"` and `size="md"`

### Component Hierarchy

```

ProductCard
├── Image (native <img>)
├── Content
│ ├── Title (native <h3>)
│ ├── PriceTag
│ └── Button (existing)
└── Badge? (if discount)

```

### Files to Create

1. `src/components/product-card/product-card.tsx`
2. `src/components/product-card/index.ts`
3. `src/components/price-tag/price-tag.tsx`
4. `src/components/price-tag/index.ts`
```

### Step 6: Extract Design Tokens

Identify visual properties from the image:

```
## Design Tokens Detected

### Colors
| Element | Color | Closest Token |
| ------- | ----- | ------------- |
| Background | #FFFFFF | `--background` |
| Primary button | #3B82F6 | `--primary` |
| Text | #1F2937 | `--foreground` |
| Muted text | #6B7280 | `--muted-foreground` |
| Border | #E5E7EB | `--border` |

### Typography
| Element | Size | Weight | Suggestion |
| ------- | ---- | ------ | ---------- |
| Title | ~18px | 600 | `text-lg font-semibold` |
| Price | ~24px | 700 | `text-2xl font-bold` |
| Description | ~14px | 400 | `text-sm` |

### Spacing
| Element | Value | Suggestion |
| ------- | ----- | ---------- |
| Card padding | ~16px | `p-4` |
| Element gap | ~12px | `gap-3` |
| Section margin | ~24px | `mb-6` |

### Effects
| Element | Value | Suggestion |
| ------- | ----- | ---------- |
| Card shadow | subtle | `shadow-sm` |
| Border radius | ~8px | `rounded-lg` |
| Hover effect | lift | `hover:shadow-md hover:-translate-y-1` |
```

### Step 7: Generate Implementation

Provide code scaffolding:

```typescript
// product-card.tsx

export interface ProductCardProps {
    /** Product image URL */
    image: string
    /** Product title */
    title: string
    /** Price in cents */
    price: number
    /** Original price if discounted */
    originalPrice?: number
    /** Called when add to cart clicked */
    onAddToCart?: () => void
    /** Additional CSS classes */
    className?: string
}

export function ProductCard({
    image,
    title,
    price,
    originalPrice,
    onAddToCart,
    className,
}: ProductCardProps) {
    const hasDiscount = originalPrice && originalPrice > price

    return (
        <div className={['...base classes...', className].filter(Boolean).join(' ')}>
            {/* Image */}
            <img src={image} alt={title} className="..." />

            {/* Content */}
            <div className="...">
                <h3 className="...">{title}</h3>

                <div className="...">
                    {hasDiscount && (
                        <span className="... line-through">
                            {formatPrice(originalPrice)}
                        </span>
                    )}
                    <span className="...">{formatPrice(price)}</span>
                </div>

                <Button onClick={onAddToCart}>
                    Add to Cart
                </Button>
            </div>
        </div>
    )
}
```

### Step 8: Accessibility Notes

Flag accessibility requirements:

```
## Accessibility Requirements

- [ ] Image must have descriptive `alt` text
- [ ] Price should be announced clearly (use `aria-label` for screen readers)
- [ ] Discount should announce "was X, now Y" not just strikethrough
- [ ] Button must be keyboard accessible
- [ ] Card should not be a giant clickable area (focus traps)
- [ ] Color contrast: verify text meets WCAG AA (4.5:1)
```

### Step 9: Confirm and Proceed

```
## Summary

Ready to create:
- 2 new components (ProductCard, PriceTag)
- 2 index files
- Reusing existing Button component

Estimated complexity: ~120 lines total

Options:
a) Generate all files now
b) Generate one component at a time
c) Just provide the code (don't create files)
d) Modify the plan first

Choice (a/b/c/d):
```

---

## Output Format

The skill should produce:

### 1. Visual Analysis

What was detected in the image

### 2. Component Breakdown

Hierarchy and structure

### 3. Design Tokens

Colors, typography, spacing extracted

### 4. Implementation Plan

Files to create, code scaffolding

### 5. Accessibility Checklist

A11y requirements

### 6. Questions (if any)

Clarifications needed

---

## Edge Cases

### Complex UI

| Scenario                    | Handling                                           |
| --------------------------- | -------------------------------------------------- |
| Dashboard with many widgets | Break into phases, prioritize core components      |
| Data table with features    | Recommend existing table library + customization   |
| Animated UI                 | Note animations separately, implement static first |
| Form with validation        | List validation rules, suggest form library        |

### Design System Mismatch

| Scenario              | Handling                                   |
| --------------------- | ------------------------------------------ |
| Colors not in palette | Suggest closest match OR propose new token |
| Non-standard spacing  | Map to nearest value (4px grid)            |
| Custom font           | Check if available, suggest fallback       |
| Unique component      | Create as one-off with clear naming        |

### Unclear Requirements

| Scenario                | Handling                       |
| ----------------------- | ------------------------------ |
| Text not readable       | Ask user to provide content    |
| Cropped UI              | Ask if more context needed     |
| Multiple states shown   | Clarify which is default state |
| Mobile + desktop in one | Ask which to prioritize        |

---

## DOs & DON'Ts

### DOs ✅

- [ ] Search codebase for existing components first
- [ ] Break complex UIs into smaller components
- [ ] Extract reusable pieces (badges, tags, etc.)
- [ ] Note accessibility requirements
- [ ] Provide props interface with JSDoc
- [ ] Suggest design token mappings
- [ ] Ask clarifying questions for ambiguities
- [ ] Estimate complexity honestly

### DON'Ts ❌

- [ ] Don't create duplicates of existing components
- [ ] Don't implement pixel-perfect without design tokens
- [ ] Don't skip accessibility considerations
- [ ] Don't create monolithic components (>200 lines)
- [ ] Don't assume interactions without asking
- [ ] Don't hardcode text content
- [ ] Don't ignore responsive requirements

---

## Example Analysis

**Input:** Screenshot of a notification toast

**Output:**

````
## Visual Analysis

**Component Type:** Toast/Notification
**Layout:** Horizontal flex, icon + content + close button
**Variants Detected:** Success (green), possibly error/warning/info

## Components Identified

1. **Toast** (New)
   - Variants: success, error, warning, info
   - Props: message, type, onClose, duration?

## Design Tokens

| Element | Value | Token |
| ------- | ----- | ----- |
| Success bg | #ECFDF5 | `--success/10` |
| Success icon | #10B981 | `--success` |
| Text | #1F2937 | `--foreground` |
| Border radius | 8px | `rounded-lg` |

## Proposed Structure

```tsx
<Toast type="success" onClose={handleClose}>
    File uploaded successfully
</Toast>
````

## Questions

1. Should toast auto-dismiss? If so, what duration?
2. Should multiple toasts stack?
3. Position: top-right, bottom-right, or configurable?

```

---

## Quick Reference

```

┌─────────────────────────────────────────────────────────────┐
│ IMAGE-TO-COMPONENT FLOW │
├─────────────────────────────────────────────────────────────┤
│ 1. VALIDATE → Check image is readable │
│ 2. ANALYZE → Identify layout, components, styles │
│ 3. CLARIFY → Ask about ambiguities │
│ 4. SEARCH → Check existing codebase │
│ 5. BREAKDOWN → Propose component hierarchy │
│ 6. TOKENS → Extract colors, typography, spacing │
│ 7. IMPLEMENT → Generate code scaffolding │
│ 8. A11Y → List accessibility requirements │
│ 9. CONFIRM → Get user approval before creating │
├─────────────────────────────────────────────────────────────┤
│ KEY QUESTIONS │
├─────────────────────────────────────────────────────────────┤
│ • Which screen to implement first? │
│ • Light/dark mode support? │
│ • Mobile/responsive behavior? │
│ • Animation/interaction details? │
│ • State variations (hover, active, disabled)? │
└─────────────────────────────────────────────────────────────┘

```

```
