# Organize Directory Skill

<command-name>organise-directory</command-name>

Organizes files and folders in a directory according to predefined rules.

## Usage

```
/organise-directory [path]
```

- If no path is provided, organize the current working directory
- Always ask for confirmation before making changes

## Organization Rules

### 1. File Type Categories

Group files into folders based on their type:

| Category  | Extensions                                                                | Target Folder |
| --------- | ------------------------------------------------------------------------- | ------------- |
| Images    | `.png`, `.jpg`, `.jpeg`, `.gif`, `.svg`, `.ico`, `.webp`, `.bmp`          | `images/`     |
| Documents | `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.ppt`, `.pptx`, `.txt`, `.rtf` | `documents/`  |
| Data      | `.json`, `.xml`, `.yaml`, `.yml`, `.csv`, `.sql`                          | `data/`       |
| Archives  | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.bz2`                              | `archives/`   |
| Videos    | `.mp4`, `.avi`, `.mkv`, `.mov`, `.wmv`, `.webm`                           | `videos/`     |
| Audio     | `.mp3`, `.wav`, `.flac`, `.aac`, `.ogg`, `.m4a`                           | `audio/`      |
| Fonts     | `.ttf`, `.otf`, `.woff`, `.woff2`, `.eot`                                 | `fonts/`      |

### 2. Do NOT Move (Protected Files/Folders)

Never move or reorganize these:

- **Git files**: `.git/`, `.gitignore`, `.gitattributes`
- **Config files**: `.env`, `.env.*`, `*.config.js`, `*.config.ts`, `*.config.mjs`
- **Package files**: `package.json`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`
- **Build configs**: `tsconfig.json`, `webpack.config.*`, `vite.config.*`, `rollup.config.*`
- **IDE settings**: `.vscode/`, `.idea/`, `.claude/`
- **Root documentation**: `README.md`, `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`
- **Node modules**: `node_modules/`
- **Build outputs**: `dist/`, `build/`, `out/`, `.next/`
- **Source directories**: `src/`, `lib/`, `app/`, `pages/`, `components/`

### 3. Naming Conventions

When renaming files (if requested):

- Use `kebab-case` for file names: `my-file-name.ts`
- Remove special characters except `-` and `_`
- Convert spaces to hyphens
- Lowercase all file names (except for specific conventions like `README.md`)

### 4. Duplicate Handling

When duplicates are detected:

1. Compare file sizes and modification dates
2. Present options to the user:
    - Keep newest
    - Keep oldest
    - Keep largest
    - Keep all (append number suffix)
    - Manual selection

### 5. Empty Folder Cleanup

- Identify empty folders after organization
- Ask user before deleting empty folders
- Never delete folders that contain hidden files (`.` prefix)

## Workflow

1. **Scan** - List all files and their current locations
2. **Analyze** - Categorize files and identify conflicts
3. **Preview** - Show proposed changes in a table format
4. **Confirm** - Ask user to approve changes
5. **Execute** - Move files and create folders as needed
6. **Report** - Summarize what was done

## Safety Measures

- Always create a backup plan (list of original locations)
- Never overwrite existing files without confirmation
- Preserve file timestamps when moving
- Log all operations performed
- If in a git repository, suggest committing before organizing

## Example Output

```
📁 Directory Organization Preview
================================

Files to organize: 15
Folders to create: 3

Proposed Changes:
┌─────────────────────┬──────────────────────────┐
│ Current Location    │ New Location             │
├─────────────────────┼──────────────────────────┤
│ logo.png            │ images/logo.png          │
│ data.json           │ data/data.json           │
│ report.pdf          │ documents/report.pdf     │
└─────────────────────┴──────────────────────────┘

Proceed with organization? [y/N]
```

## Flags

- `--dry-run` - Preview changes without executing
- `--no-confirm` - Skip confirmation prompts (use with caution)
- `--include-hidden` - Include hidden files in organization
- `--recursive` - Organize subdirectories as well
