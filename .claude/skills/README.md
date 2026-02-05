# Claude Code Skills

Custom skills for this project. Skills teach Claude specific workflows and conventions.

---

## Recommended Starter Set ⭐

These four skills cover the core daily workflow: **design → build → commit**

| Skill                  | Type       | Purpose                                              |
| ---------------------- | ---------- | ---------------------------------------------------- |
| `frontend-conventions` | Background | Project standards - improves ALL Claude interactions |
| `/image-to-component`  | Manual     | Analyze screenshot → component implementation plan   |
| `/generate-component`  | Manual     | Scaffold component + story + test                    |
| `/commit`              | Manual     | Well-formatted conventional commits                  |

---

## All Skills

### Existing

| Skill              | Invocation                   | Purpose                             |
| ------------------ | ---------------------------- | ----------------------------------- |
| organise-directory | `/organise-directory [path]` | Organize files by type into folders |

### Component Development

| Skill              | Invocation                     | Purpose                                         |
| ------------------ | ------------------------------ | ----------------------------------------------- |
| image-to-component | `/image-to-component`          | Analyze screenshot, suggest component structure |
| generate-component | `/generate-component [name]`   | Scaffold component with story and tests         |
| component-audit    | `/component-audit [path]`      | Review for a11y, performance, patterns          |
| storybook-story    | `/storybook-story [component]` | Generate comprehensive stories                  |

### Code Quality

| Skill                | Invocation                 | Purpose                            |
| -------------------- | -------------------------- | ---------------------------------- |
| frontend-conventions | _(background)_             | Styling, testing, naming standards |
| review-component     | `/review-component [path]` | Code review for React patterns     |
| a11y-check           | `/a11y-check [component]`  | Accessibility audit                |
| perf-check           | `/perf-check [component]`  | Identify render issues             |

### Documentation

| Skill              | Invocation                   | Purpose                             |
| ------------------ | ---------------------------- | ----------------------------------- |
| document-component | `/document-component [name]` | Generate JSDoc, README, examples    |
| design-tokens      | `/design-tokens`             | Extract colors, spacing, typography |
| component-diagram  | `/component-diagram`         | Generate visual component hierarchy |

### Git & Workflow

| Skill      | Invocation    | Purpose                              |
| ---------- | ------------- | ------------------------------------ |
| commit     | `/commit`     | Conventional commit messages         |
| pr-summary | `/pr-summary` | Generate PR description from changes |
| changelog  | `/changelog`  | Generate changelog from commits      |

### Testing

| Skill             | Invocation                       | Purpose                       |
| ----------------- | -------------------------------- | ----------------------------- |
| generate-tests    | `/generate-tests [component]`    | Create unit tests             |
| test-coverage     | `/test-coverage`                 | Identify untested code paths  |
| visual-regression | `/visual-regression [component]` | Set up visual regression test |

### Refactoring

| Skill           | Invocation                     | Purpose                        |
| --------------- | ------------------------------ | ------------------------------ |
| migrate-to-ts   | `/migrate-to-ts [file]`        | Convert JS to TypeScript       |
| extract-hook    | `/extract-hook [component]`    | Extract logic into custom hook |
| split-component | `/split-component [component]` | Break into smaller pieces      |

### Analysis

| Skill            | Invocation                      | Purpose                     |
| ---------------- | ------------------------------- | --------------------------- |
| bundle-impact    | `/bundle-impact`                | Estimate bundle size impact |
| dependency-check | `/dependency-check [component]` | Audit dependencies          |
| find-duplicates  | `/find-duplicates`              | Find similar components     |

---

## Edge Cases & Conditions

Comprehensive handling requirements for each Starter Set skill.

### 1. `frontend-conventions` (Background Knowledge)

**Scope Conditions:**

| Condition                             | Handling                                                      |
| ------------------------------------- | ------------------------------------------------------------- |
| Legacy code not following conventions | Document exceptions, don't force refactor unless asked        |
| Third-party library patterns differ   | Prefer library's documented patterns over project conventions |
| Conflicting patterns in codebase      | Flag inconsistency, ask user which to follow                  |
| New pattern not covered               | Ask user, then suggest adding to conventions                  |

**Edge Cases:**

- [ ] Mixed naming conventions (camelCase vs kebab-case in different areas)
- [ ] Multiple styling approaches (CSS modules + styled-components)
- [ ] Inconsistent folder structures across features
- [ ] TypeScript strict mode disabled in some files
- [ ] Different test patterns (enzyme vs testing-library)

---

### 2. `/generate-component [name]`

**Input Validation:**

| Condition                             | Action                                              |
| ------------------------------------- | --------------------------------------------------- |
| No name provided                      | Prompt user for component name                      |
| Invalid characters in name            | Reject with allowed characters list                 |
| Name starts with lowercase            | Auto-convert to PascalCase, inform user             |
| Reserved word (e.g., `Switch`, `Map`) | Warn about potential conflicts, suggest alternative |
| Name too long (>50 chars)             | Warn, proceed if confirmed                          |

**Conflict Detection:**

| Condition                                         | Action                                   |
| ------------------------------------------------- | ---------------------------------------- |
| Component already exists                          | STOP - ask: overwrite, rename, or cancel |
| Similar name exists (e.g., `Button` vs `Buttons`) | Warn about potential confusion           |
| Name conflicts with export in index               | Show conflict, ask how to resolve        |
| Directory exists but no component                 | Ask to use existing dir or create new    |

**Environment Checks:**

| Condition                     | Action                            |
| ----------------------------- | --------------------------------- |
| Not in a React project        | Warn, ask to proceed anyway       |
| No `src/components` directory | Ask where to create component     |
| Storybook not installed       | Skip story file, inform user      |
| Testing library not installed | Skip test file, inform user       |
| TypeScript not configured     | Generate `.jsx` instead of `.tsx` |

**File Generation Failures:**

| Condition                            | Action                     |
| ------------------------------------ | -------------------------- |
| Permission denied                    | Report error, suggest fix  |
| Disk full                            | Report error               |
| Path too long (Windows)              | Suggest shorter name/path  |
| Partial creation (some files failed) | Rollback all created files |

---

### 3. `/commit`

**Pre-Commit Checks:**

| Condition                      | Action                                |
| ------------------------------ | ------------------------------------- |
| No staged changes              | STOP - inform user, suggest `git add` |
| No changes at all (clean tree) | STOP - inform nothing to commit       |
| Merge conflict markers present | STOP - list conflicted files          |
| Untracked files present        | Warn, ask if should be staged         |
| Large files staged (>1MB)      | Warn about repo bloat                 |
| Binary files staged            | Warn, confirm intentional             |

**Sensitive File Detection:**

| Condition                                      | Action                                |
| ---------------------------------------------- | ------------------------------------- |
| `.env` or `.env.*` staged                      | BLOCK - refuse to commit, explain why |
| Files with `secret`, `password`, `key` in name | WARN - require explicit confirmation  |
| `credentials.json`, `*.pem`, `*.key`           | BLOCK - refuse to commit              |
| `node_modules` or `dist` staged                | WARN - likely mistake                 |
| Files matching `.gitignore` patterns           | WARN - should not be staged           |

**Commit Message Validation:**

| Condition                               | Action                      |
| --------------------------------------- | --------------------------- |
| Empty message                           | STOP - message required     |
| Message too short (<10 chars)           | WARN - suggest more detail  |
| Message too long (>72 chars first line) | WARN - suggest splitting    |
| No conventional commit type             | Add appropriate type prefix |
| Type doesn't match changes              | Suggest correct type        |

**Git State Issues:**

| Condition                       | Action                                 |
| ------------------------------- | -------------------------------------- |
| Detached HEAD                   | WARN - suggest creating branch first   |
| Rebase in progress              | STOP - complete or abort rebase first  |
| Cherry-pick in progress         | STOP - complete or abort first         |
| Pre-commit hook fails           | Report error, do NOT use `--no-verify` |
| Branch protection (main/master) | WARN - suggest feature branch          |

**Conventional Commit Types:**

| Type       | When to Use                 |
| ---------- | --------------------------- |
| `feat`     | New feature for user        |
| `fix`      | Bug fix for user            |
| `docs`     | Documentation only          |
| `style`    | Formatting, no code change  |
| `refactor` | Code change, no feature/fix |
| `perf`     | Performance improvement     |
| `test`     | Adding/fixing tests         |
| `chore`    | Build, tooling, deps        |

---

### 4. `/image-to-component`

**Image Input Validation:**

| Condition                   | Action                                         |
| --------------------------- | ---------------------------------------------- |
| No image provided           | STOP - request image                           |
| Invalid file format         | STOP - list supported formats (png, jpg, webp) |
| Image too small (<100px)    | WARN - may lack detail for analysis            |
| Image too large (>10MB)     | WARN - may slow processing                     |
| Corrupted/unreadable image  | STOP - request valid image                     |
| Screenshot of code (not UI) | STOP - clarify this skill is for UI analysis   |

**Analysis Limitations:**

| Condition                            | Action                                                        |
| ------------------------------------ | ------------------------------------------------------------- |
| Low resolution/blurry                | Note uncertainty in analysis, ask for clearer image           |
| Multiple screens/states in one image | Ask user to specify which to implement first                  |
| Animations/interactions implied      | Note that static analysis can't capture, ask user to describe |
| Dark mode/light mode unclear         | Ask which theme to implement first                            |
| Responsive breakpoints not visible   | Ask about mobile/tablet requirements                          |
| Text not readable                    | Ask user to provide text content                              |

**Component Mapping:**

| Condition                             | Action                               |
| ------------------------------------- | ------------------------------------ |
| Similar component exists in codebase  | Suggest extending/reusing existing   |
| No matching components found          | Propose new component structure      |
| Multiple ways to implement            | Present options with trade-offs      |
| Requires third-party library          | Identify library, check if installed |
| Complex component (>200 lines likely) | Suggest breaking into sub-components |

**Design Token Extraction:**

| Condition                        | Action                                              |
| -------------------------------- | --------------------------------------------------- |
| Colors don't match design system | Flag difference, suggest closest match or new token |
| Non-standard spacing             | Map to nearest design system value                  |
| Custom fonts detected            | Check if font is available, suggest fallback        |
| Icons not in icon set            | Note need to add or find alternative                |

**Output Validation:**

| Condition                                     | Action                                            |
| --------------------------------------------- | ------------------------------------------------- |
| Proposed structure conflicts with conventions | Adjust to match `frontend-conventions`            |
| Generated estimate >500 lines                 | Suggest breaking into multiple components         |
| Accessibility concerns visible                | Flag a11y requirements (alt text, contrast, etc.) |

---

## Edge Case Handling Principles

1. **STOP** = Cannot proceed, requires user action
2. **BLOCK** = Refuse to perform action (security/safety)
3. **WARN** = Proceed with caution, inform user
4. **Auto-fix** = Correct minor issues automatically, inform user

### Error Recovery

```
On failure:
├── Log what was attempted
├── Log what failed
├── Rollback partial changes if possible
├── Provide actionable fix suggestions
└── Never leave project in broken state
```

### User Confirmation Required

Always ask before:

- Overwriting existing files
- Deleting anything
- Making changes outside target directory
- Installing new dependencies
- Modifying git history

---

## Implementation Plan

### Phase 1: Starter Set (Priority)

```
Week 1
├── Day 1-2: frontend-conventions (background knowledge)
│   └── Define: component patterns, styling, testing, naming
├── Day 3-4: generate-component
│   └── Template: component + story + test scaffold
├── Day 5: commit
│   └── Conventional commits format
└── Day 6-7: image-to-component
    └── Screenshot analysis workflow
```

### Phase 2: Quality & Docs (Optional)

```
├── component-audit
├── a11y-check
├── document-component
└── storybook-story
```

### Phase 3: Workflow & Analysis (Future)

```
├── pr-summary
├── generate-tests
├── extract-hook
└── find-duplicates
```

---

## Skill Structure

Each skill follows this structure:

```
.claude/skills/
├── README.md                    # This file
├── skill-name/
│   ├── SKILL.md                 # Required: main instructions
│   ├── templates/               # Optional: code templates
│   └── examples/                # Optional: reference examples
```

### SKILL.md Template

```yaml
---
name: skill-name
description: When to use this skill (keywords matter for auto-invocation)
disable-model-invocation: true   # true for actions, false for knowledge
user-invocable: true             # true to show in / menu
argument-hint: [arg1] [arg2]     # Optional: usage hint
---

# Skill Instructions

Step-by-step instructions for Claude to follow...
```

---

## Quick Reference

| Config Option                    | Purpose                           |
| -------------------------------- | --------------------------------- |
| `disable-model-invocation: true` | Only manual `/skill` invocation   |
| `user-invocable: false`          | Background knowledge, not in menu |
| `context: fork`                  | Run in isolated subagent          |
| `allowed-tools: Read, Grep`      | Pre-approve specific tools        |

---

## Status

| Skill                | Status  |
| -------------------- | ------- |
| organise-directory   | ✅ Done |
| frontend-conventions | ✅ Done |
| generate-component   | ✅ Done |
| commit               | ✅ Done |
| image-to-component   | ✅ Done |
