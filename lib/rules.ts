/**
 * Business Rules Engine
 * Deterministic decision-making for invoice processing
 */

import { ExtractedFields, DecisionState, FieldConfidence } from "./types";

export interface RulesResult {
    decisionState: DecisionState;
    requiresReview: boolean;
    warnings: string[];
}

/**
 * Apply business rules to extracted fields
 * Rules are explicit and deterministic:
 * - If total amount missing → REJECTED
 * - If confidence is low or ambiguous → NEEDS_REVIEW
 * - If all required fields present → AUTO_APPROVED
 */
export function applyBusinessRules(fields: ExtractedFields): RulesResult {
    const warnings: string[] = [];

    // Rule 1: Total amount is mandatory - REJECT if missing
    if (fields.totalAmount === null) {
        return {
            decisionState: "REJECTED",
            requiresReview: false,
            warnings: ["Could not extract the total amount from this invoice."],
        };
    }

    // Rule 2: Check for low confidence fields
    const lowConfidenceFields: string[] = [];

    if (isLowConfidence(fields.confidence.invoiceNumber)) {
        lowConfidenceFields.push("invoice number");
        if (fields.invoiceNumber === null) {
            warnings.push("Invoice number could not be identified.");
        } else {
            warnings.push("Invoice number may be incorrect.");
        }
    }

    if (isLowConfidence(fields.confidence.vendorName)) {
        lowConfidenceFields.push("vendor name");
        if (fields.vendorName === null) {
            warnings.push("Vendor name could not be identified.");
        } else {
            warnings.push("Vendor name may be incorrect.");
        }
    }

    if (isLowConfidence(fields.confidence.invoiceDate)) {
        lowConfidenceFields.push("invoice date");
        if (fields.invoiceDate === null) {
            warnings.push("Invoice date could not be identified.");
        } else {
            warnings.push("Invoice date may be incorrect.");
        }
    }

    if (isLowConfidence(fields.confidence.totalAmount)) {
        lowConfidenceFields.push("total amount");
        warnings.push("Total amount may be incorrect.");
    }

    // Rule 3: If any critical field has low confidence → NEEDS_REVIEW
    if (lowConfidenceFields.length > 0) {
        return {
            decisionState: "NEEDS_REVIEW",
            requiresReview: true,
            warnings,
        };
    }

    // Rule 4: Check for missing optional fields (medium concern)
    if (fields.invoiceNumber === null) {
        warnings.push("Invoice number was not found, but processing can continue.");
    }

    if (fields.invoiceDate === null) {
        warnings.push("Invoice date was not found.");
        return {
            decisionState: "NEEDS_REVIEW",
            requiresReview: true,
            warnings,
        };
    }

    if (fields.vendorName === null) {
        warnings.push("Vendor name was not found.");
        return {
            decisionState: "NEEDS_REVIEW",
            requiresReview: true,
            warnings,
        };
    }

    // Rule 5: Amount validation
    if (fields.totalAmount <= 0) {
        return {
            decisionState: "REJECTED",
            requiresReview: false,
            warnings: ["Total amount must be greater than zero."],
        };
    }

    if (fields.totalAmount > 10000000) {
        warnings.push("Unusually high amount detected. Please verify.");
        return {
            decisionState: "NEEDS_REVIEW",
            requiresReview: true,
            warnings,
        };
    }

    // All checks passed → AUTO_APPROVED
    return {
        decisionState: "AUTO_APPROVED",
        requiresReview: false,
        warnings,
    };
}

/**
 * Check if confidence is low (low or none)
 */
function isLowConfidence(confidence: FieldConfidence): boolean {
    return confidence === "low" || confidence === "none";
}

/**
 * Get human-readable status message
 */
export function getStatusMessage(decisionState: DecisionState): string {
    switch (decisionState) {
        case "AUTO_APPROVED":
            return "Invoice processed successfully";
        case "NEEDS_REVIEW":
            return "We need your confirmation";
        case "REJECTED":
            return "Invoice could not be processed";
    }
}

/**
 * Get status type for UI styling
 */
export function getStatusType(decisionState: DecisionState): "success" | "warning" | "error" {
    switch (decisionState) {
        case "AUTO_APPROVED":
            return "success";
        case "NEEDS_REVIEW":
            return "warning";
        case "REJECTED":
            return "error";
    }
}
