/**
 * Invoice Field Extraction
 * Uses regex patterns and keyword proximity to extract invoice data
 */

import { ExtractedFields, FieldConfidence } from "./types";
import { normalizeDate, extractAmount, detectCurrency, cleanText } from "./normalize";

/**
 * Extract all invoice fields from OCR text
 */
export function extractInvoiceFields(rawText: string): ExtractedFields {
    const text = cleanText(rawText);
    const lines = text.split("\n");

    return {
        invoiceNumber: extractInvoiceNumber(text, lines),
        vendorName: extractVendorName(text, lines),
        invoiceDate: extractInvoiceDate(text, lines),
        totalAmount: extractTotalAmount(text, lines),
        currency: extractCurrencyFromText(text),
        confidence: {
            invoiceNumber: assessConfidence(extractInvoiceNumber(text, lines), "invoiceNumber"),
            vendorName: assessConfidence(extractVendorName(text, lines), "vendorName"),
            invoiceDate: assessConfidence(extractInvoiceDate(text, lines), "invoiceDate"),
            totalAmount: assessConfidence(extractTotalAmount(text, lines), "totalAmount"),
        },
    };
}

/**
 * Extract invoice number using common patterns
 */
function extractInvoiceNumber(text: string, lines: string[]): string | null {
    // Pattern 1: Explicit labels
    const labelPatterns = [
        /invoice\s*(?:#|no\.?|number|num)?[:\s]*([A-Z0-9\-]+)/i,
        /inv\s*(?:#|no\.?)?[:\s]*([A-Z0-9\-]+)/i,
        /(?:#|no\.?|number)[:\s]*([A-Z0-9\-]+)/i,
        /reference[:\s]*([A-Z0-9\-]+)/i,
    ];

    for (const pattern of labelPatterns) {
        const match = text.match(pattern);
        if (match && match[1] && match[1].length >= 3) {
            return match[1].trim();
        }
    }

    // Pattern 2: Look for alphanumeric codes near "Invoice" keyword
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/invoice/i.test(line)) {
            // Check same line
            const codeMatch = line.match(/\b([A-Z]{0,3}[\d\-]{4,}[A-Z0-9]*)\b/i);
            if (codeMatch) return codeMatch[1];

            // Check next line
            if (i + 1 < lines.length) {
                const nextMatch = lines[i + 1].match(/\b([A-Z]{0,3}[\d\-]{4,}[A-Z0-9]*)\b/i);
                if (nextMatch) return nextMatch[1];
            }
        }
    }

    // Pattern 3: Standalone invoice-like codes (INV-xxx, #xxx)
    const standaloneMatch = text.match(/\b(INV[\-\s]?[\dA-Z]+)\b/i);
    if (standaloneMatch) return standaloneMatch[1].replace(/\s/g, "-");

    return null;
}

/**
 * Extract vendor name using heuristics
 */
function extractVendorName(text: string, lines: string[]): string | null {
    // Pattern 1: Look for "From:", "Vendor:", "Seller:", "Bill From:"
    const vendorPatterns = [
        /(?:from|vendor|seller|bill\s*from|company)[:\s]+(.+)/i,
        /(?:issued\s*by)[:\s]+(.+)/i,
    ];

    for (const pattern of vendorPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const name = match[1].split("\n")[0].trim();
            if (name.length >= 2 && name.length <= 100) {
                return name;
            }
        }
    }

    // Pattern 2: First substantial line often is company name
    // Skip lines that look like dates, numbers, or common headers
    const skipPatterns = [
        /^invoice/i,
        /^\d+[\/\-]\d+/,
        /^date/i,
        /^page/i,
        /^bill\s*to/i,
        /^ship\s*to/i,
        /^total/i,
        /^amount/i,
    ];

    for (const line of lines.slice(0, 5)) {
        const trimmed = line.trim();
        if (trimmed.length < 3 || trimmed.length > 100) continue;

        let isSkip = false;
        for (const skip of skipPatterns) {
            if (skip.test(trimmed)) {
                isSkip = true;
                break;
            }
        }

        if (!isSkip && /^[A-Z]/.test(trimmed)) {
            // Likely a company name if starts with capital and isn't a skip pattern
            return trimmed;
        }
    }

    return null;
}

/**
 * Extract invoice date
 */
function extractInvoiceDate(text: string, lines: string[]): string | null {
    // Pattern 1: Look for labeled dates
    const datePatterns = [
        /(?:invoice\s*date|date\s*of\s*invoice|issue\s*date|issued)[:\s]+(.+)/i,
        /(?:date)[:\s]+(.+)/i,
    ];

    for (const pattern of datePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const dateStr = match[1].split("\n")[0].trim();
            const normalized = normalizeDate(dateStr);
            if (normalized) return normalized;
        }
    }

    // Pattern 2: Find any date in the document
    const dateRegex = /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}|[A-Za-z]+\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})\b/g;

    const dates: string[] = [];
    let dateMatch;
    while ((dateMatch = dateRegex.exec(text)) !== null) {
        const normalized = normalizeDate(dateMatch[1]);
        if (normalized) dates.push(normalized);
    }

    // Return the first valid date found
    return dates.length > 0 ? dates[0] : null;
}

/**
 * Extract total amount
 */
function extractTotalAmount(text: string, lines: string[]): number | null {
    // Pattern 1: Look for "Total", "Grand Total", "Amount Due", "Balance Due"
    const totalPatterns = [
        /(?:grand\s*total|total\s*amount|total\s*due|amount\s*due|balance\s*due|total)[:\s]*([^\n]+)/gi,
    ];

    const amounts: number[] = [];

    for (const pattern of totalPatterns) {
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const amountStr = match[1];
            const amount = extractAmount(amountStr);
            if (amount !== null && amount > 0) {
                amounts.push(amount);
            }
        }
    }

    // Return the largest amount (usually the grand total)
    if (amounts.length > 0) {
        return Math.max(...amounts);
    }

    // Pattern 2: Look for any currency amounts and take the largest
    const currencyPattern = /[\$€£¥₹][\s]?[\d,]+\.?\d*/g;
    let currencyMatch;
    while ((currencyMatch = currencyPattern.exec(text)) !== null) {
        const amount = extractAmount(currencyMatch[0]);
        if (amount !== null && amount > 0) {
            amounts.push(amount);
        }
    }

    return amounts.length > 0 ? Math.max(...amounts) : null;
}

/**
 * Extract currency from text
 */
function extractCurrencyFromText(text: string): string {
    return detectCurrency(text);
}

/**
 * Assess confidence level for extracted field
 */
function assessConfidence(value: unknown, fieldType: string): FieldConfidence {
    if (value === null || value === undefined) {
        return "none";
    }

    if (fieldType === "invoiceNumber") {
        const str = value as string;
        // High confidence if it has invoice-like pattern
        if (/^(INV|#)[\-\s]?\d+/i.test(str)) return "high";
        if (/\d{4,}/.test(str)) return "medium";
        return "low";
    }

    if (fieldType === "vendorName") {
        const str = value as string;
        if (str.length > 3 && str.length < 50) return "high";
        if (str.length >= 2) return "medium";
        return "low";
    }

    if (fieldType === "invoiceDate") {
        const str = value as string;
        // High confidence if valid ISO date
        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            const date = new Date(str);
            const now = new Date();
            // Date should be within reasonable range (last 2 years to next year)
            if (date.getFullYear() >= now.getFullYear() - 2 && date.getFullYear() <= now.getFullYear() + 1) {
                return "high";
            }
            return "medium";
        }
        return "low";
    }

    if (fieldType === "totalAmount") {
        const num = value as number;
        if (num > 0 && num < 10000000) return "high"; // Reasonable amount range
        if (num > 0) return "medium";
        return "low";
    }

    return "medium";
}
