# Plan: Replace Inline SVGs with react-icons

> **Goal:** Remove all hand-written SVG icons and replace them with `react-icons` imports from a **single icon set** for visual consistency.
>
> **Applies to:** `mock-proj` (main branch) — similar migration needed on `component-library` branch separately.

---

## Icon Set Decision

**Recommended: Lucide (`react-icons/lu`)**

| Criteria                    | Lucide (`lu`)     | Feather (`fi`)   | Heroicons (`hi2`)   |
| --------------------------- | ----------------- | ---------------- | ------------------- |
| Style match (stroke, 24x24) | Exact match       | Exact match      | Close (some filled) |
| Icon count                  | ~1500+            | ~287             | ~300                |
| Actively maintained         | Yes (Lucide fork) | Stale since 2022 | Yes                 |
| Covers all 7 needed icons   | Yes               | Yes              | Yes                 |

All existing SVGs are stroke-based, 24x24 — Lucide is the natural fit and has the largest catalog for future needs.

---

## Current SVG Inventory (7 icons, 3 files)

| #   | File                                             | Current Icon          | Lucide Replacement | Context                    |
| --- | ------------------------------------------------ | --------------------- | ------------------ | -------------------------- |
| 1   | `src/module/products/components/star-icon.tsx`   | Star (filled, yellow) | `LuStar`           | Product rating             |
| 2   | `src/components/layouts/ErrorFallback.tsx`       | Circle + exclamation  | `LuCircleAlert`    | Error boundary UI          |
| 3   | `src/pages/components.tsx` → `InfoIcon`          | Circle + "i"          | `LuInfo`           | InfoBox demo (info)        |
| 4   | `src/pages/components.tsx` → `CheckCircleIcon`   | Circle + checkmark    | `LuCircleCheck`    | InfoBox demo (success)     |
| 5   | `src/pages/components.tsx` → `AlertTriangleIcon` | Triangle + "!"        | `LuTriangleAlert`  | InfoBox demo (warning)     |
| 6   | `src/pages/components.tsx` → `XCircleIcon`       | Circle + X            | `LuCircleX`        | InfoBox demo (error)       |
| 7   | `public/vite.svg`                                | Vite logo             | N/A (not an icon)  | Static asset — leave as-is |

---

## Phases

### Phase 1 — Setup & Validation

- [ ] Confirm `react-icons` is installed (already at `5.5.0`)
- [ ] Verify Lucide icon names resolve correctly with a quick test import
- [ ] Establish import convention: always `import { LuXxx } from "react-icons/lu"`

### Phase 2 — Replace Icons (file by file)

#### 2a. `src/pages/components.tsx` (4 icons — lowest risk, demo page)

- [ ] Remove `InfoIcon`, `CheckCircleIcon`, `AlertTriangleIcon`, `XCircleIcon` function definitions
- [ ] Add `import { LuInfo, LuCircleCheck, LuTriangleAlert, LuCircleX } from "react-icons/lu"`
- [ ] Replace JSX references — pass `className` and `size` props to match current styling
- [ ] Visual check: icons render at same size/color in InfoBox variants

#### 2b. `src/components/layouts/ErrorFallback.tsx` (1 icon)

- [ ] Replace inline `<svg>` with `<LuCircleAlert />`
- [ ] Map current classes (`size-12 text-destructive`) → `size={48} className="text-destructive"`
- [ ] Verify `strokeWidth` appearance is acceptable (Lucide default is 2, current is 1.5)

#### 2c. `src/module/products/components/star-icon.tsx` (1 icon)

- [ ] Replace SVG body with `<LuStar />` (or explore `fill="currentColor"` since current star is filled)
- [ ] Match `w-4 h-4 text-yellow-500 fill-current` styling
- [ ] Update all import sites (`products.tsx` lines 114, 185)
- [ ] Consider: keep the wrapper component (`StarIcon`) or inline the `<LuStar>` at call sites
    - Recommendation: keep the wrapper if it carries styling, otherwise inline

### Phase 3 — Cleanup

- [ ] Delete `star-icon.tsx` if the wrapper is no longer needed
- [ ] Search codebase for any remaining `<svg` tags to confirm none were missed
- [ ] `public/vite.svg` — leave as-is (branding asset, not a UI icon)

### Phase 4 — Verify

- [ ] Build passes (`npm run build` / `vite build`)
- [ ] Visual regression check on affected pages (Products, ErrorFallback, Components demo)
- [ ] No console warnings or missing icon issues

---

## Notes

- **Do NOT mix icon sets.** All icons must come from `react-icons/lu` (Lucide).
- **Sizing convention:** Use the `size` prop (number in px) for react-icons, not `w-X h-X` Tailwind classes on the icon itself. Use `className` only for color.
- **Tree-shaking:** react-icons supports per-icon imports — bundle size impact is minimal.
- **Component library branch:** A parallel migration will be needed there for any icons inside `@nvest-solutions/common-react-components`. That is a separate effort.
