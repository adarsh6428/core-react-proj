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
    companycode: string
): Promise<ProductConfig> {
    const requestBody = {
        productid: String(productId),
        riderid: '0',
        prodtype: 'PRODUCT',
        lob,
        sublob,
        transactioncode: 'ISSU',
        calcstep: 'NBQUOTE',
        companycode,
        fkkeywordgroupid: '',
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
