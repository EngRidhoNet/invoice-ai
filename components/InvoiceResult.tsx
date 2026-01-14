"use client";

import { UIInvoice, CanonicalInvoice } from "@/lib/types";
import { downloadCSV } from "@/lib/csv";

interface InvoiceResultProps {
    ui: UIInvoice;
    canonical: CanonicalInvoice;
    onReset: () => void;
}

export default function InvoiceResult({ ui, canonical, onReset }: InvoiceResultProps) {
    const handleDownload = () => {
        downloadCSV(canonical);
    };

    return (
        <div className={`result-card status-${ui.statusType}`}>
            {/* Status Badge */}
            <div className="result-status">
                <div className={`status-indicator ${ui.statusType}`}>
                    {ui.statusType === "success" && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    )}
                    {ui.statusType === "warning" && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                    )}
                    {ui.statusType === "error" && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="15" y1="9" x2="9" y2="15" />
                            <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                    )}
                </div>
                <span className="status-text">{ui.status}</span>
            </div>

            {/* Invoice Details */}
            <div className="result-details">
                <div className="detail-row">
                    <span className="detail-label">Invoice Number</span>
                    <span className="detail-value">{ui.invoiceNumber}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Vendor</span>
                    <span className="detail-value">{ui.vendor}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Date</span>
                    <span className="detail-value">{ui.date}</span>
                </div>
                <div className="detail-row highlight">
                    <span className="detail-label">Total</span>
                    <span className="detail-value total">{ui.total}</span>
                </div>
            </div>

            {/* Warnings */}
            {ui.warnings.length > 0 && (
                <div className="result-warnings">
                    {ui.warnings.map((warning, index) => (
                        <div key={index} className="warning-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <span>{warning}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Processing Info */}
            <div className="result-meta">
                <span>Processed in {canonical.processing.processingTimeMs}ms</span>
            </div>

            {/* Actions */}
            <div className="result-actions">
                <button onClick={handleDownload} className="btn btn-secondary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download CSV
                </button>
                <button onClick={onReset} className="btn btn-primary">
                    Process Another
                </button>
            </div>
        </div>
    );
}
