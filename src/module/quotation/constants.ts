/**
 * Quotation module constants
 *
 * API configuration and active product for the quotation wizard.
 * Update these values to match your environment.
 */

/** API base URL for product config services */
export const API_BASE_URL = 'https://devlin.nvest.in'

/** Authentication headers for API requests */
export const API_HEADERS = {
    APIKey: '94CFF2C3FE6B5232DAD8D16F65F4C95005D9A4233F2CC7F6BB557C86897BB2D58A27DEAED01867FC32B13C8B1AE4A8C6094F71B5F6B0BA5E0D693322B529543F',
    RegCode: 'KIWI',
} as const

/** Default company code */
export const DEFAULT_COMPANY_CODE = 'LIBERTYGEN'

/** Default product config request parameters */
export const DEFAULT_REQUEST_PARAMS = {
    prodtype: 'PRODUCT',
    transactioncode: 'ISSU',
    calcstep: 'NBQUOTE',
    appcode: 'INSURANCEAPP',
    inforequired: {
        PRODUCTCOVERAGEMAP: '',
        PRODUCTCOVERAGERISKMAP: '',
        PRODUCTRISKITEMMAP: '',
    },
    templatelist: {
        PRODINPUT: [] as string[],
    },
} as const

/**
 * Active product configuration
 *
 * Change these values to test different products.
 * Final routing strategy TBD.
 */
export const ACTIVE_PRODUCT = {
    productId: '40002',
    lob: 'ENGR',
    sublob: 'CAR',
    productName: 'CAR',
    companycode: 'LIBERTYGEN',
    rolecode: 'UW',
} as const
