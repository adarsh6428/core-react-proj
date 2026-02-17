/**
 * Product Configuration API
 * Fetches product config from GetProductInitialData and parses it
 * using the library's parseProductConfig transformer.
 */
import {
    parseProductConfig,
    type ProductConfig,
    type ProductConfigAPIResponse,
} from '@nvest-solutions/common-react-components'

import { api } from '@/services/http-client'

import { DEFAULT_REQUEST_PARAMS } from '../constants'

interface APIEnvelope<T> {
    statusCode: number
    statusMsg?: string
    response: T
}

/**
 * Fetch and parse product configuration from API.
 * Returns a ProductConfig ready to pass to QuotationWizard.
 */
export async function fetchProductConfig(
    productId: number,
    lob: string,
    sublob: string,
    companycode: string,
    rolecode: string
): Promise<ProductConfig> {
    const requestBody = {
        productid: productId,
        prodtype: DEFAULT_REQUEST_PARAMS.prodtype,
        lob,
        sublob,
        transactioncode: DEFAULT_REQUEST_PARAMS.transactioncode,
        calcstep: DEFAULT_REQUEST_PARAMS.calcstep,
        companycode,
        inforequired: DEFAULT_REQUEST_PARAMS.inforequired,
        inputparams: { rolecode },
        templatelist: DEFAULT_REQUEST_PARAMS.templatelist,
        appcode: DEFAULT_REQUEST_PARAMS.appcode,
    }

    const response = await api.post<APIEnvelope<ProductConfigAPIResponse>>(
        '/productconfig/api/GetProductInitialData',
        requestBody
    )

    const apiData = response.data
    if (apiData.statusCode !== 200 || !apiData.response) {
        throw new Error(
            apiData.statusMsg || 'Failed to fetch product configuration'
        )
    }

    return parseProductConfig(apiData.response)
}
