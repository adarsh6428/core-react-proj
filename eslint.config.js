// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook'

import js from '@eslint/js'
import prettierConfig from 'eslint-config-prettier/flat'
import importX from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
    globalIgnores(['dist', 'storybook-static']),
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            tseslint.configs.strict,
            reactHooks.configs.flat.recommended,
            reactRefresh.configs.vite,
            jsxA11y.flatConfigs.recommended,
            importX.flatConfigs.recommended,
            importX.flatConfigs.typescript,
        ],
        languageOptions: {
            ecmaVersion: 2020,
            globals: globals.browser,
        },
        settings: {
            'import-x/resolver': {
                typescript: true,
            },
        },
        rules: {
            'import-x/no-unresolved': [
                'error',
                { ignore: ['\\.css$', '\\.svg$', '^/'] },
            ],
            'import-x/order': [
                'warn',
                {
                    groups: [
                        'builtin',
                        'external',
                        'internal',
                        'parent',
                        'sibling',
                        'index',
                    ],
                    'newlines-between': 'always',
                    alphabetize: { order: 'asc', caseInsensitive: true },
                },
            ],
            'import-x/no-duplicates': 'error',
        },
    },
    {
        files: [
            'src/components/ui/**/*.tsx',
            'src/context/**/*.tsx',
            '.storybook/**/*.tsx',
        ],
        rules: {
            'react-refresh/only-export-components': 'off',
        },
    },
    {
        files: ['src/i18n/**/*.ts'],
        rules: {
            'import-x/no-named-as-default': 'off',
            'import-x/no-named-as-default-member': 'off',
        },
    },
    prettierConfig,
    ...storybook.configs['flat/recommended'],
])
