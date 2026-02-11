/**
 * Product Configuration Service
 * Barrel export for all service modules
 */

// Types
export type {
    ProductKeyword,
    ProductKeywordValue,
    FieldDependency,
    ValueDependency,
    CoverageSectionConfig,
    ProductCoverageMap,
    ProductCoverageRiskMap,
    ProductRiskItemMap,
    ProductRider,
    ProductFund,
    ProductConfig,
    ProductInfo,
    APIResponse,
    ProductConfigAPIResponse,
    ProductConfigRequest,
    WizardStepConfig,
    FieldValueMetadata,
    FieldValueData,
    DatasourceRow,
    DatasourceMap,
    IndexedDatasource,
    IndexedDatasourceMap,
} from './types'

// API
export { fetchProductConfig } from './api'

// Dependencies
export {
    evaluateExpression,
    checkFieldVisibility,
    filterKeywordValues,
    getFilteredKeywordOptions,
    getFieldDependencies,
    getDependentFields,
    getVisibleDependentFields,
} from './dependencies'

// Datasource Helpers
export {
    buildDatasourceIndex,
    parseLookupKeywords,
    getMappingOptionsIndexed,
    getFilterMappingOptionsIndexed,
    getDynamicKeywordOptions,
    getDatasourceDependencies,
    usesDatasource,
} from './datasource-helpers'

// Field Utilities
export {
    getAllSections,
    getSectionFields,
    getRootFields,
    getChildFields,
    isYesNoField,
    isCurrencyField,
    isDateField,
    isTextareaField,
    isDateRangeField,
    isGenderField,
    isCalculatedAgeField,
    getFieldUIType,
    parseKeywordMetadata,
    getCalculatedFields,
    evaluateFormula,
    evaluateDateFormula,
    evaluateDefaultValue,
    getWizardSteps,
    getStepFields,
} from './field-utils'
export type { FieldUIType, DefaultValueOption } from './field-utils'

// Helpers
export {
    getKeywordsBySection,
    getAddonFlags,
    getAddonRelatedFields,
    getRepeaters,
    getRepeaterChildFields,
    getKeywordOptions,
    getCoverageFields,
    getProposerFields,
    getPolicyFields,
    getHistoryFields,
    getPageFields,
    getFieldsGroupedByParent,
    filterProposerData,
    PROPOSER_SECTIONS,
} from './helpers'
