/**
 * Quotation page
 *
 * Fetches product config from the API and renders the library's QuotationWizard.
 * Route: /quotation
 */
import {
    QuotationWizard,
    Skeleton,
    type ProductConfig,
    type WizardConfig,
} from '@nvest-solutions/common-react-components'
import { useEffect, useState } from 'react'

import { ACTIVE_PRODUCT } from './constants'
import { fetchProductConfig } from './services/api'

const wizardConfig: WizardConfig = {
    lob: ACTIVE_PRODUCT.lob,
    sublob: ACTIVE_PRODUCT.sublob,
    productId: ACTIVE_PRODUCT.productId,
    productName: ACTIVE_PRODUCT.productName,
    companycode: ACTIVE_PRODUCT.companycode,
}

export default function Quotation() {
    const [config, setConfig] = useState<ProductConfig | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        window.scrollTo(0, 0)

        fetchProductConfig(
            parseInt(ACTIVE_PRODUCT.productId, 10),
            ACTIVE_PRODUCT.lob,
            ACTIVE_PRODUCT.sublob,
            ACTIVE_PRODUCT.companycode,
            ACTIVE_PRODUCT.rolecode
        )
            .then(setConfig)
            .catch((err) =>
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to load product configuration'
                )
            )
    }, [])

    if (error) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-6">
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
                    <h3 className="text-sm font-medium text-destructive">
                        Failed to load product configuration
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {error}
                    </p>
                </div>
            </div>
        )
    }

    if (!config) {
        return (
            <div className="mx-auto max-w-6xl space-y-4 px-4 py-6">
                <Skeleton variant="text" width="40%" height={32} />
                <Skeleton variant="rectangular" height={64} />
                <div className="grid grid-cols-3 gap-4">
                    <Skeleton variant="rectangular" height={80} />
                    <Skeleton variant="rectangular" height={80} />
                    <Skeleton variant="rectangular" height={80} />
                </div>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-6">
            <QuotationWizard
                config={config}
                wizardConfig={wizardConfig}
                onSubmit={async (formData) => {
                    console.log('Quotation submitted:', formData)
                }}
                onSave={async (formData) => {
                    console.log('Draft saved:', formData)
                }}
            />
        </div>
    )
}
