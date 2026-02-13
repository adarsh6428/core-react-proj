# Build Obfuscation

Configurable JavaScript obfuscation for production builds, controlled by a single environment variable.

## Setup

The `.env` file contains:

```env
BUILD_OFS=0
```

| Value | Level   | Description                                                   |
| ----- | ------- | ------------------------------------------------------------- |
| `0`   | None    | Standard Vite minification (default)                          |
| `1`   | Light   | String array extraction, self-defending, hex identifiers      |
| `2`   | Medium  | Base64 encoding, control flow flattening, dead code injection |
| `3`   | Heavy   | RC4 encoding, debug protection, all thresholds maxed          |
| `4`   | Maximum | Unicode escapes, rename globals, absolute unreadable          |

If `BUILD_OFS` is missing or invalid, it defaults to `0`.

## How It Works

A custom Vite plugin in `vite.config.ts` reads `BUILD_OFS` at build time via `loadEnv` and conditionally applies `javascript-obfuscator` on the final bundled output chunks using Rollup's `renderChunk` hook.

- Only runs during `vite build` (never during `vite dev`)
- Operates on the complete bundled JS, not individual source files
- No `VITE_` prefix needed -- the variable is consumed only in `vite.config.ts`, never in client code

## Build Results

Measured on a ~652 KB baseline bundle:

| Level | JS Size   | Gzipped   | Build Time |
| ----- | --------- | --------- | ---------- |
| 0     | 652 KB    | 201 KB    | ~4s        |
| 1     | 700 KB    | 248 KB    | ~10s       |
| 2     | 6,355 KB  | 2,835 KB  | ~39s       |
| 3     | 23,853 KB | 10,175 KB | ~1m 52s    |
| 4     | 28,590 KB | 12,097 KB | ~3m 12s    |

## What Each Level Does

### Level 1 -- Light

- Extracts string literals into a shuffled/rotated array
- `selfDefending` -- code resists prettification
- Hexadecimal-style identifier names

### Level 2 -- Medium

Everything in Level 1 plus:

- Base64 string encoding (decoded at runtime)
- Control flow flattening at 75% (if/else -> switch inside while loops)
- Dead code injection at 40% (inserts unreachable blocks)
- Numbers converted to expressions (`42` -> `0x1a + 0x10`)
- String splitting into 10-char chunks
- Object key transformation
- Console output disabled (`console.log` becomes a no-op)

### Level 3 -- Heavy

Everything in Level 2 with thresholds maxed to 100%, plus:

- RC4 string encoding (replaces base64)
- Debug protection with 4s interval -- **opening DevTools freezes the browser tab**
- 5 layers of string array wrapper indirection
- String splitting into 5-char chunks

### Level 4 -- Maximum

Everything in Level 3 plus:

- Unicode escape sequences for all strings
- `renameGlobals` -- mangles global variable/function names
- String splitting into 3-char chunks

## Warnings

- **Levels 3-4**: Debug protection will freeze the browser when DevTools is opened. To debug production issues, rebuild with `BUILD_OFS=0` or `BUILD_OFS=1`.
- **Level 4**: `renameGlobals` can break code that references globals by string name. Test the app thoroughly before shipping.
- **Obfuscation is not encryption.** It raises the cost of reverse-engineering but does not prevent it. Secrets in client-side code (API keys, etc.) should be moved server-side for real protection.

## Files Involved

| File             | Role                                      |
| ---------------- | ----------------------------------------- |
| `vite.config.ts` | Custom `obfuscatorPlugin` + level presets |
| `.env`           | `BUILD_OFS` variable (not committed)      |
| `.env.example`   | Reference for developers (committed)      |
| `.gitignore`     | Excludes `.env`                           |

## Dependencies

- `javascript-obfuscator` (devDependency) -- the obfuscation engine
