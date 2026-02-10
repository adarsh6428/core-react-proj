# Quick Theme Testing Guide

## Setup (30 seconds)
```bash
npm run dev
```
Then open browser at: **http://localhost:5173** (or displayed port)

---

## Quick Test Checklist (5 minutes)

### 1. Theme Dropdown Check
- [ ] Dropdown shows: light, dark, ocean, forest, corporate
- [ ] All 5 themes are visible

### 2. Switch All Themes
- [ ] Light → works, smooth transition
- [ ] Dark → works, smooth transition
- [ ] Ocean → works, smooth transition (blue tint)
- [ ] Forest → works, smooth transition (green tint)
- [ ] Corporate → works, smooth transition (professional blue)

### 3. Persistence Test
- [ ] Select "Ocean" theme
- [ ] Refresh page (F5)
- [ ] Ocean theme still active

### 4. Console Check
- [ ] Open DevTools (F12)
- [ ] Switch themes
- [ ] No red errors in console

---

## Expected Visual Results

| Theme | Background | Primary Color | Feel |
|-------|-----------|---------------|------|
| Light | White | Dark | Clean, bright |
| Dark | Dark | Light | Modern, easy on eyes |
| Ocean | Light blue tint | Blue | Cool, aquatic |
| Forest | Light green tint | Green | Natural, calm |
| Corporate | Light purple tint | Deep blue | Professional |

---

## Pass Criteria
- ✅ All 5 themes switch correctly
- ✅ Transitions are smooth (300ms)
- ✅ Theme persists after refresh
- ✅ No console errors

---

## If Issues Found

**Theme not switching?**
- Check browser console for errors
- Verify localStorage is enabled

**Colors look wrong?**
- Check if browser supports OKLCH color space
- Try a different modern browser

**Transition not smooth?**
- Check if "Reduce Motion" is enabled in OS settings
- This is expected behavior for accessibility

---

**Test Duration:** ~5 minutes
**Last Updated:** 2026-02-06
