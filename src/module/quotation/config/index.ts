import { getAllSections, getSectionFields } from '../services/field-utils'
import type { ProductConfig } from '../services/types'
import type { StepDefinition } from '../types'

import { ENGINEERING_STEPS } from './engineering-config'
import { FIRE_STEPS } from './fire-config'
import { LIFE_STEPS } from './life-config'
import { MARINE_STEPS } from './marine-config'

export { FIRE_STEPS, LIFE_STEPS, MARINE_STEPS, ENGINEERING_STEPS }

// ============================================
// LOB → STATIC STEPS (curated layouts)
// ============================================

const LOB_STEPS: Record<string, StepDefinition[]> = {
    FIRE: FIRE_STEPS,
    LIFE: LIFE_STEPS,
    MARI: MARINE_STEPS,
    ENGR: ENGINEERING_STEPS,
}

/** Resolve static step definitions for a LOB, or undefined if none exist */
export function getStepsForLob(lob: string): StepDefinition[] | undefined {
    return LOB_STEPS[lob]
}

// ============================================
// DYNAMIC STEP BUILDER (from API data)
// ============================================

/**
 * Well-known section → step key mapping.
 * Sections sharing a step key are grouped into a single wizard step.
 */
const SECTION_TO_STEP: Record<string, string> = {
    POLICYBASICINFO: 'policyinfo',
    COVERAGESECTION: 'coverage',
    COVERSECTION: 'coverage',
    PROPOSERSECTION: 'proposer',
    INSUREDSECTION: 'proposer',
    LIFEASSURED: 'proposer',
    PREMIUMSECTION: 'premium',
    PREVIOUSPOLICYSECTION: 'history',
    MEDICALHISTORY: 'history',
    ADDITIONALSECTION: 'coverage',
    INVESTMENTSECTION: 'coverage',
}

/** Display config for well-known step keys — order defines step sequence */
const STEP_DISPLAY: {
    key: string
    name: string
    description: string
}[] = [
    {
        key: 'policyinfo',
        name: 'Policy Information',
        description: 'Policy dates and type',
    },
    { key: 'proposer', name: 'Proposer', description: 'Proposer information' },
    { key: 'coverage', name: 'Coverage', description: 'Coverage selection' },
    { key: 'history', name: 'History', description: 'Previous policy details' },
    { key: 'premium', name: 'Premium', description: 'Premium calculation' },
]

/**
 * Build wizard steps dynamically from the product config's actual sections.
 *
 * 1. Groups sections into well-known step keys (policyinfo, coverage, etc.)
 * 2. Creates additional steps for any unmapped sections (e.g. DOCUMENTSECTION)
 * 3. Skips sections with no renderable input fields
 * 4. Appends a Review step at the end
 */
export function buildStepsFromConfig(config: ProductConfig): StepDefinition[] {
    const allSections = getAllSections(config)

    // Filter to sections that have at least one input field
    const renderableSections = allSections.filter((section) => {
        const fields = getSectionFields(config, section)
        return fields.length > 0
    })

    // Group sections into step keys
    const stepSectionsMap = new Map<string, string[]>()
    const unmappedSections: string[] = []

    for (const section of renderableSections) {
        const stepKey = SECTION_TO_STEP[section]
        if (stepKey) {
            const existing = stepSectionsMap.get(stepKey)
            if (existing) {
                existing.push(section)
            } else {
                stepSectionsMap.set(stepKey, [section])
            }
        } else {
            unmappedSections.push(section)
        }
    }

    // Build steps in standard order (skip empty)
    const steps: StepDefinition[] = []
    let id = 1

    for (const display of STEP_DISPLAY) {
        const sections = stepSectionsMap.get(display.key)
        if (!sections || sections.length === 0) continue
        steps.push({
            id: id++,
            key: display.key,
            name: display.name,
            sections,
            category: 'data',
            description: display.description,
        })
    }

    // Create steps for unmapped sections
    for (const section of unmappedSections) {
        steps.push({
            id: id++,
            key: section.toLowerCase(),
            name: sectionToTitle(section),
            sections: [section],
            category: 'data',
            description: sectionToTitle(section),
        })
    }

    // Always end with Review
    steps.push({
        id: id,
        key: 'review',
        name: 'Review & Submit',
        sections: [],
        category: 'process',
        description: 'Verify and submit',
    })

    return steps
}

/** Convert "DOCUMENTSECTION" → "Document" */
function sectionToTitle(section: string): string {
    const cleaned = section
        .replace(/SECTION$/i, '')
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim()
    return cleaned || section
}
