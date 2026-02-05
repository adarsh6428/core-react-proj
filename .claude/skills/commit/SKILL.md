---
name: commit
description: Create a well-formatted conventional commit. Use when committing changes to git.
disable-model-invocation: true
user-invocable: true
argument-hint: [optional message]
---

# Commit

Creates well-formatted conventional commits with safety checks.

## Usage

```
/commit                     # Analyze changes and suggest commit
/commit fix login bug       # Commit with provided message
/commit --amend             # Amend previous commit (use carefully)
```

---

## Workflow

### Step 1: Check Git State

```bash
# Check if in git repo
git rev-parse --is-inside-work-tree

# Check current branch
git branch --show-current

# Check for ongoing operations
git status
```

| Condition               | Action                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| Not a git repo          | STOP: "Not a git repository"                                                                         |
| Detached HEAD           | WARN: "You're in detached HEAD state. Create a branch first?"                                        |
| Rebase in progress      | STOP: "Rebase in progress. Complete or abort first: `git rebase --continue` or `git rebase --abort`" |
| Merge in progress       | STOP: "Merge in progress. Complete or abort first."                                                  |
| Cherry-pick in progress | STOP: "Cherry-pick in progress. Complete or abort first."                                            |
| On main/master branch   | WARN: "You're on {branch}. Consider creating a feature branch."                                      |

### Step 2: Check for Changes

```bash
# Check staged changes
git diff --cached --stat

# Check unstaged changes
git diff --stat

# Check untracked files
git status --porcelain
```

| Condition                        | Action                                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| No staged changes, no unstaged   | STOP: "Nothing to commit. Working tree clean."                      |
| No staged changes, has unstaged  | Ask: "No staged changes. Stage all modified files? (y/n)"           |
| No staged changes, has untracked | Ask: "No staged changes. Stage these untracked files? [list files]" |
| Has staged changes               | Proceed to Step 3                                                   |

### Step 3: Security Scan

Scan staged files for sensitive content.

```bash
# Get list of staged files
git diff --cached --name-only
```

**BLOCKED Files (refuse to commit):**

| Pattern                                | Reason              |
| -------------------------------------- | ------------------- |
| `.env`, `.env.*`                       | Environment secrets |
| `*.pem`, `*.key`, `*.p12`              | Private keys        |
| `credentials.json`                     | API credentials     |
| `*secret*`, `*password*` (in filename) | Likely sensitive    |
| `id_rsa`, `id_ed25519`                 | SSH keys            |

**WARNED Files (require confirmation):**

| Pattern                     | Reason                 |
| --------------------------- | ---------------------- |
| `node_modules/`             | Should be gitignored   |
| `dist/`, `build/`, `.next/` | Build artifacts        |
| `*.log`                     | Log files              |
| Files > 1MB                 | Large files bloat repo |
| Binary files                | Confirm intentional    |
| Files matching `.gitignore` | Shouldn't be staged    |

**Action on BLOCKED:**

```
BLOCKED: Cannot commit .env file

This file likely contains secrets (API keys, passwords, etc.).
These should NEVER be committed to version control.

Instead:
1. Remove from staging: git reset HEAD .env
2. Add to .gitignore: echo ".env" >> .gitignore
3. Use .env.example for templates (without real values)
```

**Action on WARNED:**

```
WARNING: Large file detected

File: assets/video.mp4 (15.2 MB)

Large files bloat the repository permanently.
Consider using Git LFS for large binary files.

Proceed anyway? (y/n)
```

### Step 4: Analyze Changes

```bash
# Get detailed diff
git diff --cached

# Get file change summary
git diff --cached --stat
```

Analyze the diff to determine:

1. **Type of change** (feat, fix, refactor, etc.)
2. **Scope** (component, hook, page affected)
3. **Summary** of what changed

### Step 5: Generate Commit Message

**Conventional Commit Format:**

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**

| Type       | When to Use      | Example                                   |
| ---------- | ---------------- | ----------------------------------------- |
| `feat`     | New feature      | `feat(button): add loading state`         |
| `fix`      | Bug fix          | `fix(modal): prevent scroll when open`    |
| `docs`     | Documentation    | `docs(readme): update installation steps` |
| `style`    | Formatting only  | `style(button): fix indentation`          |
| `refactor` | Code restructure | `refactor(hooks): extract useToggle`      |
| `perf`     | Performance      | `perf(list): virtualize long lists`       |
| `test`     | Tests            | `test(button): add click handler tests`   |
| `chore`    | Build/tooling    | `chore(deps): update react to 18.3`       |

**Scope Detection:**

| Changed Files             | Suggested Scope    |
| ------------------------- | ------------------ |
| `src/components/button/*` | `button`           |
| `src/hooks/use-toggle.ts` | `hooks`            |
| `src/pages/home.tsx`      | `home`             |
| Multiple components       | `components`       |
| Package/config files      | `deps` or `config` |
| Mixed changes             | Omit scope         |

**Message Rules:**

- [ ] First line ≤ 72 characters
- [ ] Use imperative mood ("add" not "added")
- [ ] No period at end of subject
- [ ] Blank line between subject and body
- [ ] Body wraps at 72 characters
- [ ] Reference issues in footer: `Closes #123`

### Step 6: Confirm and Commit

Present the commit message for approval:

```
Proposed commit:
────────────────────────────────────────
feat(button): add loading spinner state

- Add loading prop to Button component
- Show spinner when loading is true
- Disable button interactions while loading
- Update Storybook stories
────────────────────────────────────────

Files to commit:
  M src/components/button/button.tsx
  M src/components/button/button.stories.tsx
  M src/components/button/index.ts

Proceed with commit? (y/n/edit)
```

**On "edit":** Let user modify the message before committing.

### Step 7: Execute Commit

```bash
git commit -m "<message>"
```

**Handle hook failures:**

| Condition                    | Action                                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| Pre-commit hook fails (lint) | Show error, suggest: "Fix issues and try again"                                        |
| Pre-commit hook fails (test) | Show error, suggest: "Tests failing. Fix or use /commit --no-verify (not recommended)" |
| Commit-msg hook fails        | Show error, explain format requirements                                                |

**IMPORTANT:** Never automatically add `--no-verify`. If user explicitly requests it, warn first:

```
WARNING: Skipping hooks is not recommended

Pre-commit hooks exist to maintain code quality.
Skipping them may introduce:
- Lint errors
- Failing tests
- Formatting issues

Are you sure? (y/n)
```

### Step 8: Post-Commit

```bash
# Verify commit
git log -1 --oneline

# Show status
git status
```

Output:

```
✓ Committed: abc1234 feat(button): add loading spinner state

Branch: feature/button-loading
Ahead of origin by 1 commit

Next steps:
- Push: git push origin feature/button-loading
- Create PR: gh pr create
```

---

## Edge Cases

### Breaking Changes

If change is breaking (removes/changes API):

```
feat(button)!: remove deprecated size prop

BREAKING CHANGE: The `size` prop no longer accepts "xs" or "xl".
Use "sm", "md", or "lg" instead.

Migration:
- size="xs" → size="sm"
- size="xl" → size="lg"
```

### Multiple Logical Changes

If staged changes contain multiple unrelated changes:

```
WARNING: Multiple unrelated changes detected

Staged changes appear to include:
1. Button loading state (src/components/button/*)
2. Modal accessibility fix (src/components/modal/*)

Best practice: Commit related changes together.

Options:
a) Commit all together (not recommended)
b) Split into separate commits (recommended)
c) Cancel and unstage manually

Choice (a/b/c):
```

**If "b" selected:** Guide through partial staging:

```bash
git reset HEAD src/components/modal/
# Then commit button changes
# Then stage and commit modal changes
```

### Merge Commits

If merging a branch:

```bash
git merge feature-branch
```

Use default merge message or customize:

```
Merge branch 'feature/button-loading' into main
```

### Amend Previous Commit

```
/commit --amend
```

```
WARNING: Amending rewrites history

Current HEAD commit:
  abc1234 feat(button): add loading state

This will modify the previous commit.
If already pushed, you'll need to force push.

Proceed? (y/n)
```

---

## Message Templates

### Feature

```
feat(<scope>): <what was added>

<Why this feature was needed>
<How it works>

Closes #<issue>
```

### Bug Fix

```
fix(<scope>): <what was fixed>

<What was the bug>
<What caused it>
<How it was fixed>

Fixes #<issue>
```

### Refactor

```
refactor(<scope>): <what was restructured>

<Why refactoring was needed>
<What changed structurally>
<What stayed the same functionally>
```

### Chore

```
chore(<scope>): <what maintenance was done>

<What was updated/configured>
```

---

## Flags

| Flag          | Effect                             |
| ------------- | ---------------------------------- |
| `--amend`     | Amend previous commit              |
| `--no-verify` | Skip hooks (requires confirmation) |
| `--dry-run`   | Show what would be committed       |
| `--all`       | Stage all modified files first     |

---

## Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│                   COMMIT MESSAGE FORMAT                      │
├─────────────────────────────────────────────────────────────┤
│  <type>(<scope>): <description>     ← 72 chars max          │
│                                                             │
│  [optional body]                    ← Wrap at 72 chars      │
│                                                             │
│  [optional footer]                  ← Closes #123           │
├─────────────────────────────────────────────────────────────┤
│                         TYPES                                │
├─────────────────────────────────────────────────────────────┤
│  feat     New feature           fix       Bug fix           │
│  docs     Documentation         style     Formatting        │
│  refactor Restructure           perf      Performance       │
│  test     Tests                 chore     Maintenance       │
├─────────────────────────────────────────────────────────────┤
│                      EXAMPLES                                │
├─────────────────────────────────────────────────────────────┤
│  feat(auth): add OAuth2 login                               │
│  fix(modal): prevent body scroll when open                  │
│  docs(readme): add installation instructions                │
│  chore(deps): update typescript to 5.3                      │
│  refactor(hooks)!: rename useToggle to useBoolean           │
│                   ^ breaking change                         │
└─────────────────────────────────────────────────────────────┘
```

---

## DOs & DON'Ts

### DOs ✅

- [ ] Write clear, descriptive messages
- [ ] Use conventional commit format
- [ ] Reference related issues
- [ ] Commit related changes together
- [ ] Review diff before committing
- [ ] Let pre-commit hooks run

### DON'Ts ❌

- [ ] Don't commit sensitive files (.env, keys)
- [ ] Don't use `--no-verify` without good reason
- [ ] Don't commit unrelated changes together
- [ ] Don't write vague messages ("fix stuff", "updates")
- [ ] Don't commit directly to main/master
- [ ] Don't commit large binary files without LFS
