/**
 * Engineering LOB — Step definitions and configuration
 *
 * Products: CAR (Contractor's All Risk), EAR (Erection All Risk)
 * Steps: Project Info → Period → Parties → Site → Risk → Coverage → Proposer → Review
 */
import type { StepDefinition } from '../types'

export const ENGINEERING_STEPS: StepDefinition[] = [
    {
        id: 1,
        key: 'projectinfo',
        name: 'Project Information',
        sections: ['PROJECT_DETAILS'],
        category: 'data',
        description: 'Project details',
    },
    {
        id: 2,
        key: 'perioddates',
        name: 'Period & Dates',
        sections: ['POLICY_PERIOD', 'PROJECT_DATES', 'MAINTENANCE_PERIOD'],
        category: 'data',
        description: 'Dates and periods',
    },
    {
        id: 3,
        key: 'parties',
        name: 'Parties',
        sections: ['PRINCIPAL_DETAILS', 'CONTRACTOR_DETAILS'],
        category: 'data',
        description: 'Principal and contractor',
    },
    {
        id: 4,
        key: 'sitedetails',
        name: 'Site Details',
        sections: ['SITE_ADDRESS', 'SITE_PROXIMITY'],
        category: 'data',
        description: 'Site information',
    },
    {
        id: 5,
        key: 'riskassessment',
        name: 'Risk Assessment',
        sections: ['NATURAL_PERILS', 'GEOLOGICAL_CONDITION'],
        category: 'data',
        description: 'Risk factors',
    },
    {
        id: 6,
        key: 'coverage',
        name: 'Coverage',
        sections: ['COVERAGESECTION', 'COVERSECTION'],
        category: 'data',
        description: 'Coverage selection',
    },
    {
        id: 7,
        key: 'proposer',
        name: 'Proposer',
        sections: ['PROPOSERSECTION'],
        category: 'data',
        description: 'Proposer information',
    },
    {
        id: 8,
        key: 'review',
        name: 'Review & Submit',
        sections: [],
        category: 'process',
        description: 'Verify and submit',
    },
]
