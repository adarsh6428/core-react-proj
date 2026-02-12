/**
 * Quotation entry page
 *
 * Reads active product from constants and renders the QuoteWizard.
 * Route: /quotation
 */

import { useEffect } from 'react'

import { ACTIVE_PRODUCT } from './constants'
import type { WizardConfig } from './types'
import { QuoteWizard } from './wizards/quote-wizard'

export default function Quotation() {
    const wizardConfig: WizardConfig = {
        lob: ACTIVE_PRODUCT.lob,
        sublob: ACTIVE_PRODUCT.sublob,
        productId: ACTIVE_PRODUCT.productId,
        productName: ACTIVE_PRODUCT.productName,
        companycode: ACTIVE_PRODUCT.companycode,
    }

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    return (
        <div className="mx-auto max-w-6xl px-4 py-6">
            <QuoteWizard config={wizardConfig} />
        </div>
    )
}
