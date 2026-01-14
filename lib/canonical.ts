/**
 * Canonical Invoice Object Builder
 * Transforms extracted fields into the single source of truth data model
 */

import { CanonicalInvoice, UIInvoice, ExtractedFields } from "./types";
import { applyBusinessRules, getStatusMessage, getStatusType } from "./rules";
import { formatAmount } from "./normalize";

/**
 * Build canonical invoice object from extracted fields
 */
export function buildCanonicalInvoice(
    fields: ExtractedFields,
    processingTimeMs: number
): CanonicalInvoice {
    const rulesResult = applyBusinessRules(fields);

    return {
        invoiceId: generateInvoiceId(fields.invoiceNumber),
        vendor: {
            name: fields.vendorName || "Unknown Vendor",
        },
        financials: {
            issueDate: fields.invoiceDate || new Date().toISOString().split("T")[0],
            totalAmount: fields.totalAmount || 0,
            currency: fields.currency || "USD",
        },
        processing: {
            decisionState: rulesResult.decisionState,
            processingTimeMs,
        },
        audit: {
            requiresReview: rulesResult.requiresReview,
            warnings: rulesResult.warnings,
        },
    };
}

/**
 * Transform canonical invoice to UI-ready object
 */
export function toUIInvoice(canonical: CanonicalInvoice): UIInvoice {
    return {
        invoiceNumber: canonical.invoiceId,
        vendor: canonical.vendor.name,
        date: formatDisplayDate(canonical.financials.issueDate),
        total: formatAmount(
            canonical.financials.totalAmount,
            canonical.financials.currency
        ),
        status: getStatusMessage(canonical.processing.decisionState),
        statusType: getStatusType(canonical.processing.decisionState),
        warnings: canonical.audit.warnings,
    };
}

/**
 * Generate invoice ID from extracted number or create fallback
 */
function generateInvoiceId(extractedNumber: string | null): string {
    if (extractedNumber) {
        return extractedNumber;
    }
    // Generate fallback ID with timestamp
    const timestamp = Date.now().toString(36).toUpperCase();
    return `INV-${timestamp}`;
}

/**
 * Format date for display
 */
function formatDisplayDate(isoDate: string): string {
    try {
        const date = new Date(isoDate);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return isoDate;
    }
}
