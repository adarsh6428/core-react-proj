/**
 * Fire LOB — Step definitions and configuration
 *
 * Products: CPIP (Commercial Package), SFSP (Standard Fire)
 * Steps: Policy Info → Coverage → History → Proposer → Review
 */
import type { StepDefinition } from '../types'

export const FIRE_STEPS: StepDefinition[] = [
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
        key: 'coverage',
        name: 'Coverage',
        sections: [
            'COVERAGESECTION',
            'COVERSECTION',
            'SFSP',
            'BURG',
            'LOP',
            'TPL',
            'WC',
        ],
        category: 'data',
        description: 'Coverage selection',
    },
    {
        id: 3,
        key: 'history',
        name: 'History',
        sections: ['PREVIOUSPOLICYSECTION'],
        category: 'data',
        description: 'Previous policy details',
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
