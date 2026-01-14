// Canonical Invoice Model - Single Source of Truth
export interface CanonicalInvoice {
  invoiceId: string;
  vendor: {
    name: string;
  };
  financials: {
    issueDate: string; // ISO format
    totalAmount: number;
    currency: string;
  };
  processing: {
    decisionState: DecisionState;
    processingTimeMs: number;
  };
  audit: {
    requiresReview: boolean;
    warnings: string[];
  };
}

// Decision States for Business Rules Engine
export type DecisionState = "AUTO_APPROVED" | "NEEDS_REVIEW" | "REJECTED";

// UI-Ready Invoice Object (derived from Canonical)
export interface UIInvoice {
  invoiceNumber: string;
  vendor: string;
  date: string;
  total: string;
  status: string;
  statusType: "success" | "warning" | "error";
  warnings: string[];
}

// Raw extracted fields before processing
export interface ExtractedFields {
  invoiceNumber: string | null;
  vendorName: string | null;
  invoiceDate: string | null;
  totalAmount: number | null;
  currency: string | null;
  confidence: {
    invoiceNumber: FieldConfidence;
    vendorName: FieldConfidence;
    invoiceDate: FieldConfidence;
    totalAmount: FieldConfidence;
  };
}

export type FieldConfidence = "high" | "medium" | "low" | "none";

// API Response Shape
export interface ProcessingResult {
  success: boolean;
  canonical: CanonicalInvoice | null;
  ui: UIInvoice | null;
  error?: string;
}

// OCR Progress Callback
export interface OCRProgress {
  status: string;
  progress: number;
}

// Processing State for UI
export type ProcessingState = 
  | { stage: "idle" }
  | { stage: "uploading" }
  | { stage: "ocr"; progress: number }
  | { stage: "processing" }
  | { stage: "complete"; result: ProcessingResult }
  | { stage: "error"; message: string };

// Demo Session State
export interface DemoSession {
  invoicesProcessed: number;
  maxInvoices: number;
  isLimitReached: boolean;
}
