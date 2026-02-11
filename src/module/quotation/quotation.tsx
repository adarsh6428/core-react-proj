/**
 * Quotation entry page
 *
 * Reads active product from constants and renders the appropriate LOB wizard.
 * Route: /quotation
 */

import { useEffect } from 'react'

import { ACTIVE_PRODUCT } from './constants'
import type { WizardConfig } from './types'
import { FireQuoteWizard } from './wizards/fire-quote-wizard'
import { LifeQuoteWizard } from './wizards/life-quote-wizard'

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
            <QuotationWizard lob={wizardConfig.lob} config={wizardConfig} />
        </div>
    )
}

function QuotationWizard({
    lob,
    config,
}: {
    lob: string
    config: WizardConfig
}) {
    switch (lob) {
        case 'LIFE':
            return <LifeQuoteWizard config={config} />
        case 'FIRE':
        case 'GHI':
        case 'ENGR':
        case 'MARI':
            return <FireQuoteWizard config={config} />
        default:
            return (
                <div className="py-20 text-center">
                    <h2 className="text-lg font-semibold text-foreground">
                        Unsupported LOB
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Line of Business &quot;{lob}&quot; is not configured.
                    </p>
                </div>
            )
    }
}
