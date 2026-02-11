/**
 * Marine LOB — Step definitions and configuration
 *
 * Products: MSV (Specific Voyage), MOP (Open Policy), MSTOP (Sales Turnover)
 * Steps: Policy Info → Voyage Details → Coverage → Proposer → Review
 */
import type { StepDefinition } from '../types'

export const MARINE_STEPS: StepDefinition[] = [
    {
        id: 1,
        key: 'policyinfo',
        name: 'Policy Information',
        sections: ['POLICYBASICINFO'],
        category: 'data',
        description: 'Policy dates and type',
    },
    {
        id: 2,
        key: 'voyage',
        name: 'Voyage Details',
        sections: ['VOYAGESECTION', 'CARGOSECTION'],
        category: 'data',
        description: 'Voyage and cargo details',
    },
    {
        id: 3,
        key: 'coverage',
        name: 'Coverage',
        sections: ['COVERAGESECTION', 'COVERSECTION'],
        category: 'data',
        description: 'Coverage selection',
    },
    {
        id: 4,
        key: 'proposer',
        name: 'Proposer',
        sections: ['PROPOSERSECTION'],
        category: 'data',
        description: 'Proposer information',
    },
    {
        id: 5,
        key: 'review',
        name: 'Review & Submit',
        sections: [],
        category: 'process',
        description: 'Verify and submit',
    },
]
