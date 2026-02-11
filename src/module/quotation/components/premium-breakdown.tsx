/**
 * PremiumBreakdown — Displays premium calculation results
 *
 * Uses productcoveragemap from config to show per-coverage premium lines.
 * Falls back to searching formData for common premium keywords.
 */
import { useMemo } from 'react'

import { useProductConfig } from '../context'

import { Section } from './section'

type FormValues = Record<string, string>

interface PremiumBreakdownProps {
    formData: FormValues
}

interface PremiumLine {
    label: string
    amount: number
    isTotal?: boolean
}

/** Common premium-related keyword patterns */
const PREMIUM_PATTERNS = [
    { pattern: /^TOTALPREMIUM$/i, label: 'Total Premium', isTotal: true },
    { pattern: /^NETPREMIUM$/i, label: 'Net Premium' },
    { pattern: /^GROSSPREMIUM$/i, label: 'Gross Premium', isTotal: true },
    { pattern: /^GST$/i, label: 'GST' },
    { pattern: /^SERVICETAX$/i, label: 'Service Tax' },
    { pattern: /^STAMPDUTY$/i, label: 'Stamp Duty' },
    { pattern: /^CESS$/i, label: 'Cess' },
    { pattern: /^DISCOUNT$/i, label: 'Discount' },
    { pattern: /^LOADING$/i, label: 'Loading' },
]

export function PremiumBreakdown({ formData }: PremiumBreakdownProps) {
    const { config } = useProductConfig()

    const premiumLines = useMemo((): PremiumLine[] => {
        const lines: PremiumLine[] = []

        // 1. Coverage-based premiums from coverageMap
        if (config?.coverageMap) {
            for (const cm of config.coverageMap) {
                const premiumKey = `${cm.coveragecode}_PREMIUM`
                const amount = parseFloat(formData[premiumKey] || '0')
                if (amount > 0) {
                    lines.push({ label: cm.coveragename, amount })
                }
            }
        }

        // 2. Standard premium keywords
        for (const { pattern, label, isTotal } of PREMIUM_PATTERNS) {
            const entry = Object.entries(formData).find(([key]) =>
                pattern.test(key)
            )
            if (entry) {
                const amount = parseFloat(entry[1] || '0')
                if (amount !== 0) {
                    lines.push({ label, amount, isTotal })
                }
            }
        }

        return lines
    }, [formData, config])

    if (premiumLines.length === 0) {
        return (
            <Section title="Premium Breakdown">
                <p className="py-6 text-center text-sm text-muted-foreground">
                    Premium will be calculated after providing required details.
                </p>
            </Section>
        )
    }

    const regularLines = premiumLines.filter((l) => !l.isTotal)
    const totalLines = premiumLines.filter((l) => l.isTotal)

    return (
        <Section title="Premium Breakdown">
            <div className="divide-y divide-border">
                {regularLines.map((line) => (
                    <div
                        key={line.label}
                        className="flex items-center justify-between py-2"
                    >
                        <span className="text-sm text-muted-foreground">
                            {line.label}
                        </span>
                        <span className="text-sm font-medium text-foreground tabular-nums">
                            {formatCurrency(line.amount)}
                        </span>
                    </div>
                ))}
                {totalLines.map((line) => (
                    <div
                        key={line.label}
                        className="flex items-center justify-between py-3"
                    >
                        <span className="text-sm font-semibold text-foreground">
                            {line.label}
                        </span>
                        <span className="text-base font-bold text-primary tabular-nums">
                            {formatCurrency(line.amount)}
                        </span>
                    </div>
                ))}
            </div>
        </Section>
    )
}

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
    }).format(amount)
}
