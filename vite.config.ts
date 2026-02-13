import path from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react-swc'
// eslint-disable-next-line import-x/default
import obfuscatorPkg from 'javascript-obfuscator'
import type { ObfuscatorOptions } from 'javascript-obfuscator'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Obfuscation presets keyed by BUILD_OFS level (1-4)
// Level 0 = no obfuscation (standard Vite minification)
const OFS_LEVELS: Record<number, ObfuscatorOptions> = {
    // Level 1 — Light: hex identifiers, string array, self-defending
    1: {
        compact: true,
        simplify: true,
        selfDefending: true,
        disableConsoleOutput: false,
        stringArray: true,
        stringArrayThreshold: 0.75,
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayEncoding: [],
        stringArrayCallsTransform: false,
        stringArrayWrappersCount: 1,
        stringArrayWrappersType: 'variable',
        controlFlowFlattening: false,
        deadCodeInjection: false,
        debugProtection: false,
        numbersToExpressions: false,
        splitStrings: false,
        transformObjectKeys: false,
        unicodeEscapeSequence: false,
        renameGlobals: false,
        identifierNamesGenerator: 'hexadecimal',
        target: 'browser',
    },

    // Level 2 — Medium: base64 encoding, control flow flattening, dead code
    2: {
        compact: true,
        simplify: true,
        selfDefending: true,
        disableConsoleOutput: true,
        stringArray: true,
        stringArrayThreshold: 0.75,
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayEncoding: ['base64'],
        stringArrayCallsTransform: true,
        stringArrayCallsTransformThreshold: 0.75,
        stringArrayWrappersCount: 2,
        stringArrayWrappersParametersMaxCount: 4,
        stringArrayWrappersType: 'function',
        stringArrayIndexShift: true,
        stringArrayWrappersChainedCalls: true,
        controlFlowFlattening: true,
        controlFlowFlatteningThreshold: 0.75,
        deadCodeInjection: true,
        deadCodeInjectionThreshold: 0.4,
        numbersToExpressions: true,
        splitStrings: true,
        splitStringsChunkLength: 10,
        transformObjectKeys: true,
        debugProtection: false,
        unicodeEscapeSequence: false,
        renameGlobals: false,
        identifierNamesGenerator: 'hexadecimal',
        target: 'browser',
    },

    // Level 3 — Heavy: RC4 encoding, debug protection, all thresholds maxed
    3: {
        compact: true,
        simplify: true,
        selfDefending: true,
        disableConsoleOutput: true,
        stringArray: true,
        stringArrayThreshold: 1,
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayEncoding: ['rc4'],
        stringArrayCallsTransform: true,
        stringArrayCallsTransformThreshold: 1,
        stringArrayWrappersCount: 5,
        stringArrayWrappersParametersMaxCount: 5,
        stringArrayWrappersType: 'function',
        stringArrayIndexShift: true,
        stringArrayWrappersChainedCalls: true,
        controlFlowFlattening: true,
        controlFlowFlatteningThreshold: 1,
        deadCodeInjection: true,
        deadCodeInjectionThreshold: 1,
        numbersToExpressions: true,
        splitStrings: true,
        splitStringsChunkLength: 5,
        transformObjectKeys: true,
        debugProtection: true,
        debugProtectionInterval: 4000,
        unicodeEscapeSequence: false,
        renameGlobals: false,
        identifierNamesGenerator: 'hexadecimal',
        target: 'browser',
    },

    // Level 4 — Maximum: unicode escapes, rename globals, absolute unreadable
    4: {
        compact: true,
        simplify: true,
        selfDefending: true,
        disableConsoleOutput: true,
        stringArray: true,
        stringArrayThreshold: 1,
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayEncoding: ['rc4'],
        stringArrayCallsTransform: true,
        stringArrayCallsTransformThreshold: 1,
        stringArrayWrappersCount: 5,
        stringArrayWrappersParametersMaxCount: 5,
        stringArrayWrappersType: 'function',
        stringArrayIndexShift: true,
        stringArrayWrappersChainedCalls: true,
        controlFlowFlattening: true,
        controlFlowFlatteningThreshold: 1,
        deadCodeInjection: true,
        deadCodeInjectionThreshold: 1,
        numbersToExpressions: true,
        splitStrings: true,
        splitStringsChunkLength: 3,
        transformObjectKeys: true,
        debugProtection: true,
        debugProtectionInterval: 4000,
        unicodeEscapeSequence: true,
        renameGlobals: true,
        identifierNamesGenerator: 'hexadecimal',
        target: 'browser',
    },
}

/**
 * Custom Vite plugin that obfuscates final output chunks using javascript-obfuscator.
 * Uses renderChunk (runs on bundled output) instead of transform (individual source files)
 * so that obfuscation applies to the complete bundle — not per-module.
 */
function obfuscatorPlugin(options: ObfuscatorOptions): Plugin {
    return {
        name: 'vite-obfuscator',
        apply: 'build',
        enforce: 'post',
        renderChunk(code, chunk) {
            if (!chunk.fileName.endsWith('.js')) return null
            // eslint-disable-next-line import-x/no-named-as-default-member
            const result = obfuscatorPkg.obfuscate(code, {
                ...options,
                sourceMap: false,
            })
            return { code: result.getObfuscatedCode(), map: null }
        },
    }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    const rawLevel = parseInt(env.BUILD_OFS || '0', 10)
    const ofsLevel = Number.isNaN(rawLevel)
        ? 0
        : Math.max(0, Math.min(4, rawLevel))
    const shouldObfuscate = command === 'build' && ofsLevel > 0

    if (shouldObfuscate) {
        console.log(`\n🔒 Build obfuscation: level ${ofsLevel}\n`)
    }

    return {
        plugins: [
            react(),
            tailwindcss(),
            ...(shouldObfuscate
                ? [obfuscatorPlugin(OFS_LEVELS[ofsLevel])]
                : []),
        ],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
            },
        },
    }
})
