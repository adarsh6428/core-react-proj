/**
 * Life LOB — Step definitions and configuration
 *
 * Products: ULIP, Term, Endowment
 * Steps: Proposer → Coverage → Premium → Review
 */
import type { StepDefinition } from '../types'

export const LIFE_STEPS: StepDefinition[] = [
    {
        id: 1,
        key: 'proposer',
        name: 'Proposer & Life Assured',
        sections: ['PROPOSERSECTION', 'LIFEASSURED', 'INSUREDSECTION'],
        category: 'data',
        description: 'Proposer and insured details',
    },
    {
        id: 2,
        key: 'coverage',
        name: 'Coverage',
        sections: [
            'COVERAGESECTION',
            'ADDITIONALSECTION',
            'INVESTMENTSECTION',
            'PREMIUMSECTION',
        ],
        category: 'data',
        description: 'Coverage and investment',
    },
    {
        id: 3,
        key: 'history',
        name: 'History',
        sections: ['PREVIOUSPOLICYSECTION', 'MEDICALHISTORY'],
        category: 'data',
        description: 'Policy and medical history',
    },
    {
        id: 4,
        key: 'premium',
        name: 'Premium',
        sections: ['PREMIUMSECTION'],
        category: 'data',
        description: 'Premium calculation',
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
