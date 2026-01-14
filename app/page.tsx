"use client";

import { useState, useCallback } from "react";
import UploadForm from "@/components/UploadForm";
import InvoiceResult from "@/components/InvoiceResult";
import DemoBadge from "@/components/DemoBadge";
import ProcessingStatus from "@/components/ProcessingStatus";
import { extractTextFromImage } from "@/lib/ocr";
import { ProcessingState, DemoSession, ProcessingResult } from "@/lib/types";

const MAX_DEMO_INVOICES = 2;

export default function Home() {
  const [processingState, setProcessingState] = useState<ProcessingState>({ stage: "idle" });
  const [demoSession, setDemoSession] = useState<DemoSession>({
    invoicesProcessed: 0,
    maxInvoices: MAX_DEMO_INVOICES,
    isLimitReached: false,
  });
  const [result, setResult] = useState<ProcessingResult | null>(null);

  const handleFileSelected = useCallback(async (file: File) => {
    // Check demo limit
    if (demoSession.isLimitReached) {
      setProcessingState({
        stage: "error",
        message: "Demo limit reached. Please refresh to process more invoices.",
      });
      return;
    }

    try {
      // Stage 1: OCR
      setProcessingState({ stage: "ocr", progress: 0 });

      const ocrText = await extractTextFromImage(file, (progress) => {
        setProcessingState({
          stage: "ocr",
          progress: progress.progress,
        });
      });

      // Stage 2: Processing
      setProcessingState({ stage: "processing" });

      const response = await fetch("/api/process-invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: ocrText }),
      });

      const processingResult: ProcessingResult = await response.json();

      if (!processingResult.success) {
        setProcessingState({
          stage: "error",
          message: processingResult.error || "Processing failed",
        });
        return;
      }

      // Update demo session
      const newCount = demoSession.invoicesProcessed + 1;
      setDemoSession({
        ...demoSession,
        invoicesProcessed: newCount,
        isLimitReached: newCount >= MAX_DEMO_INVOICES,
      });

      // Stage 3: Complete
      setResult(processingResult);
      setProcessingState({
        stage: "complete",
        result: processingResult,
      });
    } catch (error) {
      setProcessingState({
        stage: "error",
        message: error instanceof Error ? error.message : "An error occurred",
      });
    }
  }, [demoSession]);

  const handleReset = useCallback(() => {
    setProcessingState({ stage: "idle" });
    setResult(null);
  }, []);

  const isProcessing =
    processingState.stage === "uploading" ||
    processingState.stage === "ocr" ||
    processingState.stage === "processing";

  return (
    <main className="main-container">
      {/* Demo Badge */}
      <DemoBadge session={demoSession} />

      {/* Header */}
      <header className="header">
        <div className="header-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <h1 className="header-title">Invoice AI</h1>
        <p className="header-subtitle">
          Transform invoice documents into business-ready data
        </p>
      </header>

      {/* Main Content */}
      <div className="content">
        {processingState.stage === "idle" && (
          <UploadForm
            onFileSelected={handleFileSelected}
            isProcessing={false}
            disabled={demoSession.isLimitReached}
          />
        )}

        {isProcessing && (
          <ProcessingStatus
            stage={processingState.stage as "uploading" | "ocr" | "processing"}
            progress={processingState.stage === "ocr" ? (processingState as { progress: number }).progress : undefined}
          />
        )}

        {processingState.stage === "error" && (
          <div className="error-container">
            <div className="error-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 className="error-title">Something went wrong</h2>
            <p className="error-message">{(processingState as { message: string }).message}</p>
            <button onClick={handleReset} className="btn btn-primary">
              Try Again
            </button>
          </div>
        )}

        {processingState.stage === "complete" && result?.canonical && result?.ui && (
          <InvoiceResult
            ui={result.ui}
            canonical={result.canonical}
            onReset={handleReset}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>Powered by client-side OCR · No data leaves your browser</p>
      </footer>
    </main>
  );
}
