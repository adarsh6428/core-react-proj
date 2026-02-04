# Language (i18n) System

This project uses [i18next](https://www.i18next.com/) with [react-i18next](https://react.i18next.com/) for internationalization, wrapped in a custom React Context for language state management.

## Architecture Overview

```
src/
├── i18n/
│   ├── index.ts              # i18next initialization
│   └── locales/
│       ├── en.json            # English translations
│       └── hi.json            # Hindi translations
└── context/
    └── language/
        ├── index.ts           # Public exports
        ├── language-provider.tsx  # React Context provider
        ├── use-language.ts    # useLanguage() hook
        ├── types.ts           # TypeScript types
        └── utils.ts           # Direction (LTR/RTL) utilities
```

## Where Locale Files Are Kept

Translation files live in **`src/i18n/locales/`** as flat JSON files, one per language:

- `en.json` -- English (default / fallback)
- `hi.json` -- Hindi

### Locale File Format

Keys can be flat or nested. Nested keys are accessed with dot notation (e.g. `form.title`).

```json
{
    "appTitle": "mock-proj",
    "language": "Language",
    "languages": {
        "en": "English",
        "hi": "हिन्दी"
    },
    "form": {
        "title": "User Registration",
        "username": "Username"
    },
    "validation": {
        "usernameMin": "Username must be at least 3 characters"
    }
}
```

> Every locale file must contain the same set of keys. Missing keys fall back to the `en` locale.

## How to Use Translations in Components

### Option 1: `useTranslation()` (react-i18next)

Use this when you only need to translate text.

```tsx
import { useTranslation } from 'react-i18next'

export default function HomePage() {
    const { t } = useTranslation()

    return (
        <div>
            <h1>{t('appTitle')}</h1>
            <p>{t('form.title')}</p>
        </div>
    )
}
```

### Option 2: `useLanguage()` (custom hook)

Use this when you need the current language, text direction, or the ability to switch languages.

```tsx
import { useLanguage } from '@/context/language'

function LanguageSelector() {
    const { language, direction, supportedLanguages, changeLanguage } =
        useLanguage()

    return (
        <select
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
        >
            {supportedLanguages.map((lang) => (
                <option key={lang} value={lang}>
                    {lang}
                </option>
            ))}
        </select>
    )
}
```

**Returned values:**

| Property             | Type                       | Description                          |
| -------------------- | -------------------------- | ------------------------------------ |
| `language`           | `'en' \| 'hi'`             | Current active language              |
| `direction`          | `'ltr' \| 'rtl'`           | Text direction for the language      |
| `supportedLanguages` | `readonly Language[]`      | List of all supported language codes |
| `changeLanguage`     | `(lang: Language) => void` | Switch the active language           |

## How to Add a New Language

Follow these steps to add a new locale (e.g. French `fr`):

### 1. Create the locale file

Create `src/i18n/locales/fr.json` with the same key structure as `en.json`:

```json
{
    "appTitle": "mock-proj",
    "language": "Langue",
    "languages": {
        "en": "English",
        "hi": "हिन्दी",
        "fr": "Français"
    },
    "form": {
        "title": "Inscription de l'utilisateur"
    }
}
```

### 2. Register it in i18next config

In `src/i18n/index.ts`, import the new file and add it to `resources`:

```ts
import fr from '@/i18n/locales/fr.json'

i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        hi: { translation: hi },
        fr: { translation: fr }, // add this
    },
    // ...
})
```

### 3. Add the language code to `SUPPORTED_LANGUAGES`

In `src/context/language/types.ts`:

```ts
export const SUPPORTED_LANGUAGES = ['en', 'hi', 'fr'] as const
```

The `Language` type updates automatically since it derives from `SUPPORTED_LANGUAGES`.

### 4. Update the `languages` key in all existing locale files

Add a display name entry for the new language in every locale file so the language selector can show it:

```json
"languages": {
  "en": "English",
  "hi": "हिन्दी",
  "fr": "Français"
}
```

### 5. (If RTL) Register as an RTL language

If the new language is right-to-left, add its code to the `RTL_LANGUAGES` set in `src/context/language/utils.ts`:

```ts
const RTL_LANGUAGES = new Set<string>(['ar', 'he', 'fa', 'ur', 'new-rtl-code'])
```

## How Language Persistence Works

- The selected language is saved to `localStorage` under the key `lang`.
- On app load, i18next and the `LanguageProvider` both read from `localStorage` to restore the user's last choice.
- If no saved preference exists, the default is `en`.

## RTL Support

The system automatically sets `document.documentElement.dir` to `rtl` or `ltr` based on the active language. Languages listed in the `RTL_LANGUAGES` set (`ar`, `he`, `fa`, `ur`) are treated as RTL; all others default to LTR.
