/**
 * CSV Export Generator
 * Generates CSV output from canonical invoice object
 */

import { CanonicalInvoice } from "./types";

const CSV_HEADERS = ["Invoice No", "Vendor", "Date", "Total", "Currency", "Status"];

/**
 * Generate CSV string from canonical invoice
 */
export function generateCSV(invoice: CanonicalInvoice): string {
    const row = [
        escapeCSV(invoice.invoiceId),
        escapeCSV(invoice.vendor.name),
        escapeCSV(invoice.financials.issueDate),
        invoice.financials.totalAmount.toFixed(2),
        escapeCSV(invoice.financials.currency),
        escapeCSV(invoice.processing.decisionState),
    ];

    return [CSV_HEADERS.join(","), row.join(",")].join("\n");
}

/**
 * Generate CSV string from multiple invoices
 */
export function generateCSVBatch(invoices: CanonicalInvoice[]): string {
    if (invoices.length === 0) {
        return CSV_HEADERS.join(",");
    }

    const rows = invoices.map((invoice) =>
        [
            escapeCSV(invoice.invoiceId),
            escapeCSV(invoice.vendor.name),
            escapeCSV(invoice.financials.issueDate),
            invoice.financials.totalAmount.toFixed(2),
            escapeCSV(invoice.financials.currency),
            escapeCSV(invoice.processing.decisionState),
        ].join(",")
    );

    return [CSV_HEADERS.join(","), ...rows].join("\n");
}

/**
 * Escape CSV field value
 */
function escapeCSV(value: string): string {
    // If value contains comma, quote, or newline, wrap in quotes
    if (/[,"\n\r]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

/**
 * Trigger browser download of CSV file
 */
export function downloadCSV(invoice: CanonicalInvoice, filename?: string): void {
    const csv = generateCSV(invoice);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename || `invoice-${invoice.invoiceId}.csv`;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}
