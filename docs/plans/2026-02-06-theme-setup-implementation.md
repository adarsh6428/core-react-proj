# Theme Setup Enhancement Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Expand theme system from 2 themes (light/dark) to 5 themes (light, dark, ocean, forest, corporate) with complete color tokens and smooth transitions.

**Architecture:** Simplify theme provider by removing system detection, add 3 new color palettes (ocean, forest, corporate), add missing semantic color tokens (secondary, accent, card, destructive, muted), and implement 300ms transition animations.

**Tech Stack:** React Context API, TypeScript, Tailwind CSS v4, OKLCH color space

---

## Task 1: Update Theme Types

**Files:**
- Modify: `src/context/theme/types.ts:1-9`

**Step 1: Update theme types**

Replace entire file content with:

```typescript
export const THEMES = ['light', 'dark', 'ocean', 'forest', 'corporate'] as const

export type Theme = (typeof THEMES)[number]

export interface ThemeContextValue {
    theme: Theme
    setTheme: (theme: Theme) => void
    isTransitioning: boolean
}
```

**Changes:**
- Expanded THEMES from 3 to 5 options
- Removed `resolvedTheme` (no longer needed)
- Added `isTransitioning` for animation state

**Step 2: Verify TypeScript compilation**

Run: `npm run build`
Expected: Should compile with TypeScript errors in theme-provider.tsx (we'll fix next)

**Step 3: Commit**

```bash
git add src/context/theme/types.ts
git commit -m "feat(theme): expand to 5 themes and add transition state"
```

---

## Task 2: Simplify Theme Provider

**Files:**
- Modify: `src/context/theme/theme-provider.tsx:1-50`

**Step 1: Replace theme provider implementation**

Replace entire file content with:

```typescript
import { createContext, useCallback, useEffect, useState } from 'react'

import type { Theme, ThemeContextValue } from './types'
import { THEMES } from './types'

const STORAGE_KEY = 'theme'
const TRANSITION_DURATION = 300

function applyTheme(theme: Theme) {
    document.documentElement.className = theme
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => {
        const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
        return saved && THEMES.includes(saved) ? saved : 'light'
    })

    const [isTransitioning, setIsTransitioning] = useState(false)

    const setTheme = useCallback((newTheme: Theme) => {
        setIsTransitioning(true)
        setThemeState(newTheme)
        localStorage.setItem(STORAGE_KEY, newTheme)
        applyTheme(newTheme)

        setTimeout(() => {
            setIsTransitioning(false)
        }, TRANSITION_DURATION)
    }, [])

    useEffect(() => {
        applyTheme(theme)
    }, [theme])

    return (
        <ThemeContext value={{ theme, setTheme, isTransitioning }}>
            {children}
        </ThemeContext>
    )
}
```

**Changes:**
- Removed `getSystemTheme()` function
- Removed `resolvedTheme` logic
- Removed matchMedia listeners
- Simplified `applyTheme()` to just set className
- Added `isTransitioning` state
- Added transition timeout in `setTheme`
- Default to 'light' instead of 'system'

**Step 2: Verify TypeScript compilation**

Run: `npm run build`
Expected: Should compile successfully (root-layout.tsx still works)

**Step 3: Commit**

```bash
git add src/context/theme/theme-provider.tsx
git commit -m "feat(theme): simplify provider and add transition state"
```

---

## Task 3: Add Missing Color Tokens to Existing Themes

**Files:**
- Modify: `src/index.css:45-101`

**Step 1: Add missing tokens to :root (light theme)**

In the `:root` block (after line 51), add these new color tokens:

```css
:root {
    --background: oklch(1 0 0);
    --foreground: oklch(0.145 0 0);
    --primary: oklch(0.205 0 0);
    --primary-foreground: oklch(0.985 0 0);
    --muted-foreground: oklch(0.556 0 0);
    --border: oklch(0.922 0 0);

    /* NEW: Semantic colors */
    --secondary: oklch(0.556 0 0);
    --secondary-foreground: oklch(0.985 0 0);
    --accent: oklch(0.623 0.214 259.815);
    --accent-foreground: oklch(0.985 0 0);
    --muted: oklch(0.97 0 0);
    --card: oklch(1 0 0);
    --card-foreground: oklch(0.145 0 0);
    --destructive: oklch(0.577 0.245 27.325);
    --destructive-foreground: oklch(0.985 0 0);

    /* Status colors */
    --error: oklch(0.577 0.245 27.325);
    --error-foreground: oklch(0.985 0 0);
    --success: oklch(0.627 0.194 149.214);
    --success-foreground: oklch(0.985 0 0);
    --warning: oklch(0.769 0.188 85.29);
    --warning-foreground: oklch(0.205 0 0);
    --info: oklch(0.623 0.214 259.815);
    --info-foreground: oklch(0.985 0 0);

    /* Interactive states */
    --ring: oklch(0.205 0 0);
    --input-border: oklch(0.922 0 0);
    --input-bg: oklch(1 0 0);
    --disabled: oklch(0.556 0 0 / 50%);

    /* Surface variants */
    --surface: oklch(1 0 0);
    --surface-elevated: oklch(0.97 0 0);
    --overlay: oklch(0 0 0 / 50%);
}
```

**Step 2: Add missing tokens to .dark theme**

In the `.dark` block (after line 79), add these new color tokens:

```css
.dark {
    --background: oklch(0.145 0 0);
    --foreground: oklch(0.985 0 0);
    --primary: oklch(0.922 0 0);
    --primary-foreground: oklch(0.145 0 0);
    --muted-foreground: oklch(0.708 0 0);
    --border: oklch(1 0 0 / 10%);

    /* NEW: Semantic colors */
    --secondary: oklch(0.708 0 0);
    --secondary-foreground: oklch(0.145 0 0);
    --accent: oklch(0.683 0.206 258.338);
    --accent-foreground: oklch(0.985 0 0);
    --muted: oklch(0.205 0 0);
    --card: oklch(0.145 0 0);
    --card-foreground: oklch(0.985 0 0);
    --destructive: oklch(0.637 0.237 25.331);
    --destructive-foreground: oklch(0.985 0 0);

    /* Status colors (slightly adjusted for dark backgrounds) */
    --error: oklch(0.637 0.237 25.331);
    --error-foreground: oklch(0.985 0 0);
    --success: oklch(0.697 0.186 148.574);
    --success-foreground: oklch(0.985 0 0);
    --warning: oklch(0.809 0.178 84.429);
    --warning-foreground: oklch(0.205 0 0);
    --info: oklch(0.683 0.206 258.338);
    --info-foreground: oklch(0.985 0 0);

    /* Interactive states */
    --ring: oklch(0.922 0 0);
    --input-border: oklch(1 0 0 / 15%);
    --input-bg: oklch(0.205 0 0);
    --disabled: oklch(0.708 0 0 / 50%);

    /* Surface variants */
    --surface: oklch(0.145 0 0);
    --surface-elevated: oklch(0.205 0 0);
    --overlay: oklch(0 0 0 / 70%);
}
```

**Step 3: Update @theme inline block**

In the `@theme inline` block (lines 5-43), add mappings for new tokens:

```css
@theme inline {
    /* --- Base --- */
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-muted-foreground: var(--muted-foreground);
    --color-border: var(--border);

    /* --- NEW: Semantic --- */
    --color-secondary: var(--secondary);
    --color-secondary-foreground: var(--secondary-foreground);
    --color-accent: var(--accent);
    --color-accent-foreground: var(--accent-foreground);
    --color-muted: var(--muted);
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-destructive: var(--destructive);
    --color-destructive-foreground: var(--destructive-foreground);

    /* --- Status colors --- */
    --color-error: var(--error);
    --color-error-foreground: var(--error-foreground);
    --color-success: var(--success);
    --color-success-foreground: var(--success-foreground);
    --color-warning: var(--warning);
    --color-warning-foreground: var(--warning-foreground);
    --color-info: var(--info);
    --color-info-foreground: var(--info-foreground);

    /* --- Interactive states --- */
    --color-ring: var(--ring);
    --color-input-border: var(--input-border);
    --color-input-bg: var(--input-bg);
    --color-disabled: var(--disabled);

    /* --- Surface variants --- */
    --color-surface: var(--surface);
    --color-surface-elevated: var(--surface-elevated);
    --color-overlay: var(--overlay);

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

**Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat(theme): add missing semantic color tokens to light/dark"
```

---

## Task 4: Add Ocean Theme

**Files:**
- Modify: `src/index.css` (add after .dark block)

**Step 1: Add .ocean theme class**

After the `.dark` block (after line 101), add:

```css
.ocean {
    --background: oklch(0.97 0.01 240);
    --foreground: oklch(0.2 0.02 240);
    --primary: oklch(0.45 0.15 240);
    --primary-foreground: oklch(0.985 0 0);
    --muted-foreground: oklch(0.5 0.05 240);
    --border: oklch(0.85 0.02 240);

    /* Semantic colors */
    --secondary: oklch(0.55 0.12 200);
    --secondary-foreground: oklch(0.985 0 0);
    --accent: oklch(0.55 0.12 200);
    --accent-foreground: oklch(0.985 0 0);
    --muted: oklch(0.93 0.01 240);
    --card: oklch(0.98 0.005 240);
    --card-foreground: oklch(0.2 0.02 240);
    --destructive: oklch(0.577 0.245 27.325);
    --destructive-foreground: oklch(0.985 0 0);

    /* Status colors */
    --error: oklch(0.577 0.245 27.325);
    --error-foreground: oklch(0.985 0 0);
    --success: oklch(0.627 0.194 149.214);
    --success-foreground: oklch(0.985 0 0);
    --warning: oklch(0.769 0.188 85.29);
    --warning-foreground: oklch(0.2 0.02 240);
    --info: oklch(0.55 0.15 240);
    --info-foreground: oklch(0.985 0 0);

    /* Interactive states */
    --ring: oklch(0.45 0.15 240);
    --input-border: oklch(0.85 0.02 240);
    --input-bg: oklch(0.99 0.005 240);
    --disabled: oklch(0.5 0.05 240 / 50%);

    /* Surface variants */
    --surface: oklch(0.97 0.01 240);
    --surface-elevated: oklch(0.95 0.01 240);
    --overlay: oklch(0.2 0.02 240 / 50%);
}
```

**Step 2: Test in browser**

Run: `npm run dev`
Action: Open app, select "ocean" theme from dropdown
Expected: Blue-tinted interface with calming ocean colors

**Step 3: Commit**

```bash
git add src/index.css
git commit -m "feat(theme): add ocean theme with blue palette"
```

---

## Task 5: Add Forest Theme

**Files:**
- Modify: `src/index.css` (add after .ocean block)

**Step 1: Add .forest theme class**

After the `.ocean` block, add:

```css
.forest {
    --background: oklch(0.97 0.01 120);
    --foreground: oklch(0.2 0.02 120);
    --primary: oklch(0.42 0.12 150);
    --primary-foreground: oklch(0.985 0 0);
    --muted-foreground: oklch(0.5 0.05 120);
    --border: oklch(0.85 0.02 120);

    /* Semantic colors */
    --secondary: oklch(0.58 0.10 140);
    --secondary-foreground: oklch(0.985 0 0);
    --accent: oklch(0.58 0.10 140);
    --accent-foreground: oklch(0.985 0 0);
    --muted: oklch(0.93 0.01 120);
    --card: oklch(0.98 0.005 120);
    --card-foreground: oklch(0.2 0.02 120);
    --destructive: oklch(0.577 0.245 27.325);
    --destructive-foreground: oklch(0.985 0 0);

    /* Status colors */
    --error: oklch(0.577 0.245 27.325);
    --error-foreground: oklch(0.985 0 0);
    --success: oklch(0.627 0.194 149.214);
    --success-foreground: oklch(0.985 0 0);
    --warning: oklch(0.769 0.188 85.29);
    --warning-foreground: oklch(0.2 0.02 120);
    --info: oklch(0.623 0.214 259.815);
    --info-foreground: oklch(0.985 0 0);

    /* Interactive states */
    --ring: oklch(0.42 0.12 150);
    --input-border: oklch(0.85 0.02 120);
    --input-bg: oklch(0.99 0.005 120);
    --disabled: oklch(0.5 0.05 120 / 50%);

    /* Surface variants */
    --surface: oklch(0.97 0.01 120);
    --surface-elevated: oklch(0.95 0.01 120);
    --overlay: oklch(0.2 0.02 120 / 50%);
}
```

**Step 2: Test in browser**

Action: Select "forest" theme from dropdown
Expected: Green-tinted interface with natural forest colors

**Step 3: Commit**

```bash
git add src/index.css
git commit -m "feat(theme): add forest theme with green palette"
```

---

## Task 6: Add Corporate Theme

**Files:**
- Modify: `src/index.css` (add after .forest block)

**Step 1: Add .corporate theme class**

After the `.forest` block, add:

```css
.corporate {
    --background: oklch(0.96 0.005 250);
    --foreground: oklch(0.2 0.02 250);
    --primary: oklch(0.40 0.12 250);
    --primary-foreground: oklch(0.985 0 0);
    --muted-foreground: oklch(0.5 0.05 250);
    --border: oklch(0.85 0.02 250);

    /* Semantic colors */
    --secondary: oklch(0.50 0.10 260);
    --secondary-foreground: oklch(0.985 0 0);
    --accent: oklch(0.50 0.10 260);
    --accent-foreground: oklch(0.985 0 0);
    --muted: oklch(0.92 0.005 250);
    --card: oklch(0.98 0.003 250);
    --card-foreground: oklch(0.2 0.02 250);
    --destructive: oklch(0.577 0.245 27.325);
    --destructive-foreground: oklch(0.985 0 0);

    /* Status colors */
    --error: oklch(0.577 0.245 27.325);
    --error-foreground: oklch(0.985 0 0);
    --success: oklch(0.627 0.194 149.214);
    --success-foreground: oklch(0.985 0 0);
    --warning: oklch(0.769 0.188 85.29);
    --warning-foreground: oklch(0.2 0.02 250);
    --info: oklch(0.50 0.12 250);
    --info-foreground: oklch(0.985 0 0);

    /* Interactive states */
    --ring: oklch(0.40 0.12 250);
    --input-border: oklch(0.85 0.02 250);
    --input-bg: oklch(0.99 0.003 250);
    --disabled: oklch(0.5 0.05 250 / 50%);

    /* Surface variants */
    --surface: oklch(0.96 0.005 250);
    --surface-elevated: oklch(0.94 0.005 250);
    --overlay: oklch(0.2 0.02 250 / 50%);
}
```

**Step 2: Test in browser**

Action: Select "corporate" theme from dropdown
Expected: Blue-gray professional interface

**Step 3: Commit**

```bash
git add src/index.css
git commit -m "feat(theme): add corporate theme with blue-gray palette"
```

---

## Task 7: Add Theme Transition Animations

**Files:**
- Modify: `src/index.css` (add after @custom-variant line)

**Step 1: Add CSS transition rules**

After the `@custom-variant dark` line (line 3), add:

```css
/* Theme transition animations */
:root,
:root * {
    transition-property: background-color, border-color, color, fill, stroke;
    transition-duration: 300ms;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

/* Disable transitions on theme change for immediate visual feedback */
:root.transitioning,
:root.transitioning * {
    transition: none !important;
}
```

**Step 2: Update custom variant to support all themes**

Replace the `@custom-variant dark` line with:

```css
@custom-variant dark (&:is(.dark *));
@custom-variant ocean (&:is(.ocean *));
@custom-variant forest (&:is(.forest *));
@custom-variant corporate (&:is(.corporate *));
```

**Step 3: Test smooth transitions**

Action: Switch between different themes rapidly
Expected: Smooth 300ms color transitions, no jarring flashes

**Step 4: Commit**

```bash
git add src/index.css
git commit -m "feat(theme): add smooth 300ms theme transitions"
```

---

## Task 8: Manual Testing

**Files:**
- None (testing only)

**Step 1: Test all theme switches**

Run: `npm run dev`

Actions:
1. Open browser at http://localhost:5173
2. Switch to each theme: light → dark → ocean → forest → corporate
3. Verify colors look correct and consistent
4. Verify transitions are smooth (300ms)
5. Verify no console errors

Expected: All 5 themes work with smooth transitions

**Step 2: Test localStorage persistence**

Actions:
1. Select "ocean" theme
2. Refresh page
3. Verify "ocean" theme persists

Expected: Theme persists across page refreshes

**Step 3: Test theme dropdown rendering**

Action: Check that all 5 themes appear in dropdown
Expected: Dropdown shows: light, dark, ocean, forest, corporate

**Step 4: Document test results**

Create notes on any visual issues or adjustments needed

---

## Task 9: Build and Verify

**Files:**
- None (verification only)

**Step 1: Run TypeScript build**

Run: `npm run build`
Expected: Build completes with no errors

**Step 2: Run linter**

Run: `npm run lint`
Expected: No linting errors

**Step 3: Preview production build**

Run: `npm run preview`
Action: Test all themes in production build
Expected: All themes work in production build

**Step 4: Final commit**

```bash
git add .
git commit -m "chore: verify theme system build and lint"
```

---

## Completion Checklist

- [ ] Task 1: Updated theme types (5 themes, transition state)
- [ ] Task 2: Simplified theme provider (removed system detection)
- [ ] Task 3: Added missing color tokens to light/dark themes
- [ ] Task 4: Added ocean theme
- [ ] Task 5: Added forest theme
- [ ] Task 6: Added corporate theme
- [ ] Task 7: Added smooth transition animations
- [ ] Task 8: Manual testing completed
- [ ] Task 9: Build and lint verification passed

**Total estimated time:** 30-40 minutes

**Result:** Complete theme system with 5 themes, full color token coverage, and smooth transitions.
