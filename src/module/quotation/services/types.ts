/**
 * Product Configuration Types
 * Type definitions for the GetProductInitialData API response
 *
 * This drives the entire dynamic quotation wizard — every form field,
 * dropdown, dependency rule, and validation comes from these types.
 */

// ============================================
// DATASOURCE BINDING
// ============================================

/** Metadata for field value datasource lookup */
export interface FieldValueMetadata {
    /** Lookup condition: "col_pr_pt=@PR_PT" — @KEYWORD references another field's value */
    lookup?: string
    /** Column name for dropdown value */
    keywordvalue: string
    /** Column name for dropdown display (or "null" to use keywordvalue) */
    keyworddisplay: string
}

/** Datasource binding configuration for a keyword's dropdown options */
export interface FieldValueData {
    /** Reference to datasource key (e.g., "PTPPTMASTER") */
    fieldvaluecode: string
    /** Source type: MAPPING (from datasource) or FILTERMAPPING (filter existing keywordvalues) */
    fieldvaluesourcetype: 'MAPPING' | 'FILTERMAPPING'
    /** Metadata defining lookup, value and display columns */
    fieldvaluemetadata: FieldValueMetadata
}

// ============================================
// CORE FIELD DEFINITIONS
// ============================================

/** Form field definition from productkeyword */
export interface ProductKeyword {
    keyword: string
    keywordcaption: string
    keywordtype: string
    keyworddatatype?: string
    parentkeyword?: string
    keysequence: number
    defaultvalue?: string
    ismandatory: boolean
    inputoroutput?: string
    keywordsection: string
    coveragecode?: string
    addonstype?: string
    maxrepeatercount?: number
    keyminvalue?: number
    keymaxvalue?: number
    minlength?: number
    maxlength?: number
    metadata?: string
    riskitemcode?: string
    regex?: string
    coverageriskcategory?: string
    /** UI behavior: SHOW, HIDE, DISABLE */
    defaultuibehavior?: 'SHOW' | 'HIDE' | 'DISABLE' | string
    /** Flag indicating field uses datasource for dropdown options */
    chkfieldsource?: boolean
    /** Datasource configuration for dropdown binding */
    fieldvaluedata?: FieldValueData[]
}

/** Dropdown option from productkeywordvalue */
export interface ProductKeywordValue {
    keyword: string
    keyworddisplay: string
    keywordvalue: string
    defaultselected: boolean
    keyvalsequence: number
    /** Display sequence for dropdown ordering — null values shown at end */
    displaysequence?: number | null
    /** JSON metadata for additional configuration */
    metadata?: string | null
}

// ============================================
// DEPENDENCY RULES
// ============================================

/**
 * Field visibility dependency (productkeyworddependency)
 * Controls whether a field is shown/hidden based on another field's value
 */
export interface FieldDependency {
    changedkeyword: string
    changedkeywordvalue: string
    actionedkeyword: string
    actiontotake: string
    operatortype?: string
    expression?: string
}

/**
 * Dropdown value dependency (productkeyworddependencyvalue)
 * Controls which dropdown options are visible based on another field's value
 */
export interface ValueDependency {
    changedkeyword: string
    changedkeywordvalue: string
    actionedkeyword: string
    actionedkeywordvalue: string
    actiontotake: string
    operatortype?: string
    expression?: string
}

// ============================================
// COVERAGE, RISK ITEMS, RIDERS, FUNDS
// ============================================

/** Parsed coverage section metadata (from COVERSECTION keyword metadata) */
export interface CoverageSectionConfig {
    keyword: string
    code: string
    name: string
    shortName: string
    icon: string
    color: string
    order: number
    bothLocations: boolean
    isMandatory: boolean
    defaultSelected: boolean
}

/** Coverage map entry — coverage code to display name (for premium breakdown) */
export interface ProductCoverageMap {
    coveragecode: string
    coveragename: string
    coverageflag?: string
    addontype?: string
    coveragegroup?: string
    metadata?: string
}

/** Coverage to risk item mapping */
export interface ProductCoverageRiskMap {
    coveragecode: string
    coveragename: string
    riskitemcode: string
    riskitemname: string
    coverageflag?: string
    addontype?: string
    coveragecategory?: string
    parentcoveragecode?: string
    metadata?: string
}

/** Risk item section header */
export interface ProductRiskItemMap {
    riskitemcode: string
    riskitemname: string
    metadata?: string
}

/** Rider product (Life insurance) */
export interface ProductRider {
    productid: number
    productname: string
    productuin?: string
    shortform?: string
    lob: string
    sublob: string
    status?: string
    prodtype?: string
}

/** Fund info (ULIP products) */
export interface ProductFund {
    fundname: string
    fundcode: string
    funduin?: string
    risklevel?: string | null
    fmcbasecharge?: number
    guaranteecharge?: number
    effectivedatefrom?: string
    effectivedateto?: string
    fundtype?: string
}

// ============================================
// DATASOURCE TYPES
// ============================================

/** Datasource row — dynamic columns */
export type DatasourceRow = Record<string, string>

/** Datasource map — keyed by datasource name (e.g., PTPPTMASTER) */
export type DatasourceMap = Record<string, DatasourceRow[]>

/** Pre-indexed datasource structure for O(1) lookups */
export interface IndexedDatasource {
    rows: DatasourceRow[]
    /** Index: column → value → Set of row indices */
    indexes: Map<string, Map<string, Set<number>>>
}

/** Map of datasource name to indexed structure */
export type IndexedDatasourceMap = Map<string, IndexedDatasource>

// ============================================
// PRODUCT CONFIG (PROCESSED)
// ============================================

/** Full processed product configuration — the central data structure */
export interface ProductConfig {
    productId: number
    productName: string
    keywords: ProductKeyword[]
    keywordValues: Record<string, ProductKeywordValue[]>
    fieldDependencies: FieldDependency[]
    valueDependencies: ValueDependency[]
    coverageSections: Record<string, CoverageSectionConfig>
    coverageMap: ProductCoverageMap[]
    coverageRiskMap: ProductCoverageRiskMap[]
    riskItemMap: ProductRiskItemMap[]
    riders: ProductRider[]
    funds: ProductFund[]
    datasource: DatasourceMap
    indexedDatasource?: IndexedDatasourceMap

    // ---- Lookup indexes (built once in mapAPIResponse) ----
    /** keyword string → ProductKeyword (O(1) field lookup by code) */
    keywordMap?: Map<string, ProductKeyword>
    /** keywordsection → ProductKeyword[] pre-sorted by keysequence */
    keywordsBySection?: Map<string, ProductKeyword[]>
    /** parentkeyword → ProductKeyword[] pre-sorted by keysequence */
    keywordsByParent?: Map<string, ProductKeyword[]>
    /** coveragecode → ProductKeyword[] pre-sorted by keysequence */
    keywordsByCoverage?: Map<string, ProductKeyword[]>
    /** actionedkeyword → FieldDependency[] */
    fieldDepsByActioned?: Map<string, FieldDependency[]>
    /** changedkeyword → FieldDependency[] */
    fieldDepsByChanged?: Map<string, FieldDependency[]>
    /** actionedkeyword → ValueDependency[] */
    valueDepsByActioned?: Map<string, ValueDependency[]>
}

/** Product metadata (lightweight, for context) */
export interface ProductInfo {
    productId: number
    productName: string
    lob: string
    sublob: string
}

// ============================================
// API TYPES
// ============================================

/** API response wrapper */
export interface APIResponse<T> {
    statusCode: number
    statusMsg?: string
    response: T
}

/** Raw API response from GetProductInitialData */
export interface ProductConfigAPIResponse {
    productid: number
    productname: string
    productkeyword: ProductKeyword[]
    productkeywordvalue: ProductKeywordValue[]
    productkeyworddependency: FieldDependency[]
    productkeyworddependencyvalue: ValueDependency[]
    productcoveragemap?: ProductCoverageMap[]
    productcoverageriskmap?: ProductCoverageRiskMap[]
    productriskitemmap?: ProductRiskItemMap[]
    riders?: ProductRider[]
    funds?: ProductFund[]
    productkeyworddatasource?: DatasourceMap
}

/** API request for GetProductInitialData */
export interface ProductConfigRequest {
    productid: number
    prodtype: string
    lob: string
    sublob: string
    transactioncode: string
    calcstep: string
    companycode: string
    inforequired?: Record<string, string>
}

/** Wizard step configuration */
export interface WizardStepConfig {
    id: number
    key: string
    name: string
    sections: string[]
    icon?: string
    description?: string
}
