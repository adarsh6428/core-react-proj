# Theme Setup Enhancement Design

**Date:** 2026-02-06
**Project:** Insurance Core React Application

## Overview

Enhance the existing theme system to include multiple color themes, complete color token coverage, and smooth transition animations.

## Current State

**Existing files:**
- `src/context/theme/types.ts` - Theme types
- `src/context/theme/theme-provider.tsx` - Context provider with localStorage
- `src/context/theme/use-theme.ts` - Theme hook
- `src/index.css` - CSS variables for light/dark themes

**Current features:**
- Light/dark/system theme modes
- System preference detection
- localStorage persistence
- Basic color tokens (background, foreground, primary, status colors)

## Goals

1. Add 3 new color themes (ocean, forest, corporate)
2. Complete color token coverage (secondary, accent, card, destructive, muted)
3. Add smooth theme transition animations
4. Simplify theme selection (remove system detection complexity)

## Architecture

### Theme Options

Replace current `['light', 'dark', 'system']` with:
```typescript
['light', 'dark', 'ocean', 'forest', 'corporate']
```

Each theme is self-contained with complete color definitions.

### File Changes

**1. types.ts**
- Update THEMES array to 5 options
- Remove `resolvedTheme` (no longer needed without system detection)
- Add `isTransitioning` flag for animation state

**2. theme-provider.tsx**
- Remove system theme detection logic
- Remove matchMedia listeners
- Add transition state management
- Simplify to: load from localStorage → apply CSS class
- Add 300ms transition delay

**3. index.css**
- Add 3 new theme class definitions (`.ocean`, `.forest`, `.corporate`)
- Add missing color tokens to all themes
- Add CSS transitions for smooth theme changes

**4. use-theme.ts**
- No changes needed (just returns context)

## Color Palettes

### Ocean Theme (Trust/Reliability)
- **Primary:** Deep ocean blue `oklch(0.45 0.15 240)`
- **Background:** Soft blue-white `oklch(0.97 0.01 240)`
- **Accent:** Teal `oklch(0.55 0.12 200)`
- **Personality:** Calming, trustworthy, professional

### Forest Theme (Growth/Security)
- **Primary:** Forest green `oklch(0.42 0.12 150)`
- **Background:** Warm off-white `oklch(0.97 0.01 120)`
- **Accent:** Sage `oklch(0.58 0.10 140)`
- **Personality:** Natural, secure, stable

### Corporate Theme (Professional)
- **Primary:** Corporate blue `oklch(0.40 0.12 250)`
- **Background:** Cool gray-white `oklch(0.96 0.005 250)`
- **Accent:** Steel blue `oklch(0.50 0.10 260)`
- **Personality:** Modern, professional, trustworthy

### Complete Color Token List

Each theme includes:
- **Base:** background, foreground, primary, primary-foreground
- **Semantic:** secondary, secondary-foreground, accent, accent-foreground, muted, muted-foreground, card, card-foreground, destructive, destructive-foreground
- **Interactive:** border, ring, input-border, input-bg, disabled
- **Status:** error, error-foreground, success, success-foreground, warning, warning-foreground, info, info-foreground
- **Surfaces:** surface, surface-elevated, overlay

## Theme Switching Flow

1. User selects theme from dropdown
2. `setTheme(newTheme)` called
3. Set `isTransitioning = true`
4. Update state and localStorage
5. Apply CSS class to `document.documentElement`
6. After 300ms, set `isTransitioning = false`
7. CSS transitions handle smooth color changes

## CSS Transitions

```css
:root {
    transition: background-color 300ms ease, color 300ms ease;
}

* {
    transition:
        background-color 300ms ease,
        border-color 300ms ease,
        color 300ms ease;
}
```

## Implementation Steps

1. Update `types.ts` with new theme types
2. Simplify `theme-provider.tsx` (remove system detection)
3. Add transition state management to provider
4. Extend `index.css` with 3 new theme classes
5. Add missing color tokens to all 5 themes
6. Add CSS transition rules
7. Update root-layout.tsx dropdown (already works with new themes)
8. Test theme switching and transitions

## Benefits

- **More choice:** 5 distinct themes vs 2 (light/dark)
- **Complete tokens:** All semantic colors available
- **Better UX:** Smooth transitions, no jarring changes
- **Simpler code:** Removed system detection complexity
- **Professional:** Color palettes designed for insurance/business context

## Trade-offs

- Removed system preference detection (explicit theme selection only)
- More CSS to maintain (5 themes instead of 2)
- Slightly larger CSS bundle (~15% increase)
